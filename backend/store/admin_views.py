"""Protected Admin Dashboard API views (JWT + is_staff required)."""
import csv

from django.conf import settings
from django.core.cache import cache
from django.db.models import Count, Q, Sum
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .media_service import MediaUploadError, delete_media, upload_media
from .models import (
    Appointment,
    BoutiqueStore,
    BrandSettings,
    CampaignBanner,
    Category,
    Collection,
    Inquiry,
    NewsletterSubscriber,
    Order,
    Product,
    ProductMedia,
)
from .pagination import StandardResultsPagination
from .serializers import (
    AppointmentAdminSerializer,
    BoutiqueStoreSerializer,
    BrandSettingsSerializer,
    CampaignBannerSerializer,
    CategorySerializer,
    CollectionSerializer,
    InquiryAdminSerializer,
    NewsletterSubscriberSerializer,
    OrderSerializer,
    ProductAdminWriteSerializer,
    ProductDetailSerializer,
    ProductListSerializer,
    ProductMediaSerializer,
)


class IsAdminStaff(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


class AdminDashboardStatsView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        total_revenue = (
            Order.objects.exclude(status="cancelled").aggregate(total=Sum("total_amount"))["total"] or 0
        )
        new_inquiries_count = Inquiry.objects.filter(status="new").count()
        unread_inquiries_count = Inquiry.objects.filter(is_read=False).count()
        pending_appointments_count = Appointment.objects.filter(status="pending").count()
        pending_orders_count = Order.objects.filter(status="pending").count()
        total_products = Product.objects.count()
        active_products = Product.objects.filter(is_active=True).count()
        low_stock_products = Product.objects.filter(is_active=True, stock_quantity__lte=2).count()
        newsletter_count = NewsletterSubscriber.objects.filter(is_active=True).count()

        recent_inquiries = Inquiry.objects.select_related("product")[:5]
        recent_appointments = Appointment.objects.select_related("store")[:5]
        recent_orders = Order.objects.prefetch_related("items")[:5]
        top_viewed = Product.objects.filter(is_active=True).order_by("-view_count")[:5]

        db_engine = settings.DATABASES["default"]["ENGINE"].split(".")[-1]
        return Response(
            {
                "kpis": {
                    "total_revenue": float(total_revenue),
                    "total_orders": Order.objects.count(),
                    "pending_orders": pending_orders_count,
                    "new_inquiries": new_inquiries_count,
                    "unread_inquiries": unread_inquiries_count,
                    "total_inquiries": Inquiry.objects.count(),
                    "pending_appointments": pending_appointments_count,
                    "total_appointments": Appointment.objects.count(),
                    "total_products": total_products,
                    "active_products": active_products,
                    "low_stock_products": low_stock_products,
                    "newsletter_subscribers": newsletter_count,
                    "active_campaigns": CampaignBanner.objects.filter(is_active=True).count(),
                },
                "infrastructure": {
                    "database": "NeonDB PostgreSQL" if "postgres" in db_engine else "SQLite (Dev Fallback)",
                    "media_storage": "Cloudinary" if settings.USE_CLOUDINARY else "Local Storage (Dev Fallback)",
                    "cloudinary_configured": settings.USE_CLOUDINARY,
                    "neondb_configured": "postgres" in db_engine,
                },
                "recent_inquiries": InquiryAdminSerializer(recent_inquiries, many=True).data,
                "recent_appointments": AppointmentAdminSerializer(recent_appointments, many=True).data,
                "recent_orders": OrderSerializer(recent_orders, many=True).data,
                "top_viewed_products": [
                    {"id": p.id, "name": p.name, "sku": p.sku, "view_count": p.view_count, "price": float(p.price)}
                    for p in top_viewed
                ],
            }
        )


class AdminBrandSettingsView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        return Response(BrandSettingsSerializer(BrandSettings.get_solo()).data)

    def patch(self, request):
        settings_obj = BrandSettings.get_solo()
        serializer = BrandSettingsSerializer(settings_obj, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        cache.delete("public_brand_settings")
        return Response(serializer.data)


class AdminMediaUploadView(APIView):
    """Upload an image or video directly to Cloudinary (or local storage fallback)."""

    permission_classes = [IsAdminStaff]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        uploaded = request.FILES.get("file")
        if not uploaded:
            return Response(
                {"error": "No file provided. Send a multipart field named 'file'.", "code": "validation_error"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        subfolder = request.data.get("folder", "products").strip() or "products"
        try:
            result = upload_media(uploaded, subfolder=subfolder, request=request)
            return Response(result, status=status.HTTP_201_CREATED)
        except MediaUploadError as exc:
            return Response(
                {"error": str(exc), "code": "media_upload_error"},
                status=status.HTTP_400_BAD_REQUEST,
            )


class AdminProductListCreateView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        qs = (
            Product.objects.all()
            .select_related("category", "collection")
            .prefetch_related("media")
        )
        if search := request.query_params.get("search"):
            qs = qs.filter(Q(name__icontains=search) | Q(sku__icontains=search))
        if category := request.query_params.get("category"):
            qs = qs.filter(category__id=category)
        if status_filter := request.query_params.get("status"):
            if status_filter == "active":
                qs = qs.filter(is_active=True)
            elif status_filter == "inactive":
                qs = qs.filter(is_active=False)
            elif status_filter == "low_stock":
                qs = qs.filter(stock_quantity__lte=2)

        qs = qs.order_by("-created_at")
        paginator = StandardResultsPagination()
        page = paginator.paginate_queryset(qs, request)
        return paginator.get_paginated_response(ProductListSerializer(page, many=True).data)

    def post(self, request):
        serializer = ProductAdminWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()

        # Attach any uploaded media URLs passed inline
        media_items = request.data.get("media", [])
        if isinstance(media_items, list):
            for idx, m in enumerate(media_items):
                if isinstance(m, dict) and m.get("url"):
                    ProductMedia.objects.create(
                        product=product,
                        url=m["url"],
                        public_id=m.get("public_id", ""),
                        media_type=m.get("media_type", "image"),
                        alt_text=m.get("alt_text", product.name),
                        is_primary=bool(m.get("is_primary", idx == 0)),
                        sort_order=idx,
                    )

        return Response(ProductDetailSerializer(product).data, status=status.HTTP_201_CREATED)


class AdminProductDetailView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request, pk):
        product = get_object_or_404(
            Product.objects.select_related("category", "collection").prefetch_related("media", "variants"),
            pk=pk,
        )
        return Response(ProductDetailSerializer(product).data)

    def patch(self, request, pk):
        product = get_object_or_404(Product, pk=pk)
        serializer = ProductAdminWriteSerializer(product, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()

        if "media" in request.data and isinstance(request.data["media"], list):
            # Sync media ordering/primary flags cleanly if provided
            existing_ids = []
            for idx, m in enumerate(request.data["media"]):
                if not isinstance(m, dict) or not m.get("url"):
                    continue
                if m.get("id"):
                    pm = ProductMedia.objects.filter(id=m["id"], product=product).first()
                    if pm:
                        pm.is_primary = bool(m.get("is_primary", idx == 0))
                        pm.sort_order = idx
                        pm.alt_text = m.get("alt_text", pm.alt_text)
                        pm.save()
                        existing_ids.append(pm.id)
                else:
                    pm = ProductMedia.objects.create(
                        product=product,
                        url=m["url"],
                        public_id=m.get("public_id", ""),
                        media_type=m.get("media_type", "image"),
                        alt_text=m.get("alt_text", product.name),
                        is_primary=bool(m.get("is_primary", idx == 0)),
                        sort_order=idx,
                    )
                    existing_ids.append(pm.id)
            if existing_ids:
                for removed in product.media.exclude(id__in=existing_ids):
                    delete_media(removed.public_id, removed.media_type)
                    removed.delete()

        product.refresh_from_db()
        return Response(ProductDetailSerializer(product).data)

    def delete(self, request, pk):
        product = get_object_or_404(Product, pk=pk)
        for m in product.media.all():
            delete_media(m.public_id, m.media_type)
        product.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminProductMediaAddView(APIView):
    permission_classes = [IsAdminStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request, pk):
        product = get_object_or_404(Product, pk=pk)
        uploaded = request.FILES.get("file")
        if uploaded:
            try:
                res = upload_media(uploaded, subfolder="products", request=request)
            except MediaUploadError as exc:
                return Response({"error": str(exc), "code": "media_upload_error"}, status=400)
            is_primary = not product.media.filter(media_type="image").exists() and res["media_type"] == "image"
            pm = ProductMedia.objects.create(
                product=product,
                url=res["url"],
                public_id=res["public_id"],
                media_type=res["media_type"],
                alt_text=request.data.get("alt_text", product.name),
                is_primary=is_primary,
                sort_order=product.media.count(),
            )
            return Response(ProductMediaSerializer(pm).data, status=status.HTTP_201_CREATED)

        url = request.data.get("url")
        if not url:
            return Response({"error": "Provide a file or media URL.", "code": "validation_error"}, status=400)
        pm = ProductMedia.objects.create(
            product=product,
            url=url,
            public_id=request.data.get("public_id", ""),
            media_type=request.data.get("media_type", "image"),
            alt_text=request.data.get("alt_text", product.name),
            is_primary=bool(request.data.get("is_primary", False)),
            sort_order=product.media.count(),
        )
        return Response(ProductMediaSerializer(pm).data, status=status.HTTP_201_CREATED)


class AdminProductMediaDeleteView(APIView):
    permission_classes = [IsAdminStaff]

    def delete(self, request, pk, media_id):
        pm = get_object_or_404(ProductMedia, pk=media_id, product_id=pk)
        delete_media(pm.public_id, pm.media_type)
        pm.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminCategoryListCreateView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        qs = Category.objects.annotate(product_count=Count("products")).order_by("sort_order", "name")
        return Response(CategorySerializer(qs, many=True).data)

    def post(self, request):
        serializer = CategorySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(CategorySerializer(serializer.save()).data, status=status.HTTP_201_CREATED)


class AdminCategoryDetailView(APIView):
    permission_classes = [IsAdminStaff]

    def patch(self, request, pk):
        cat = get_object_or_404(Category, pk=pk)
        serializer = CategorySerializer(cat, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        return Response(CategorySerializer(serializer.save()).data)

    def delete(self, request, pk):
        cat = get_object_or_404(Category, pk=pk)
        if cat.products.exists():
            return Response(
                {"error": "Cannot delete a category that still contains products.", "code": "conflict"},
                status=status.HTTP_409_CONFLICT,
            )
        cat.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminCollectionListCreateView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        qs = Collection.objects.annotate(product_count=Count("products")).order_by("sort_order", "name")
        return Response(CollectionSerializer(qs, many=True).data)

    def post(self, request):
        serializer = CollectionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(CollectionSerializer(serializer.save()).data, status=status.HTTP_201_CREATED)


class AdminCollectionDetailView(APIView):
    permission_classes = [IsAdminStaff]

    def patch(self, request, pk):
        col = get_object_or_404(Collection, pk=pk)
        serializer = CollectionSerializer(col, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        return Response(CollectionSerializer(serializer.save()).data)

    def delete(self, request, pk):
        col = get_object_or_404(Collection, pk=pk)
        col.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminBannerListCreateView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        qs = CampaignBanner.objects.all()
        if placement := request.query_params.get("placement"):
            qs = qs.filter(placement=placement)
        return Response(CampaignBannerSerializer(qs, many=True).data)

    def post(self, request):
        serializer = CampaignBannerSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(CampaignBannerSerializer(serializer.save()).data, status=status.HTTP_201_CREATED)


class AdminBannerDetailView(APIView):
    permission_classes = [IsAdminStaff]

    def patch(self, request, pk):
        banner = get_object_or_404(CampaignBanner, pk=pk)
        serializer = CampaignBannerSerializer(banner, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        return Response(CampaignBannerSerializer(serializer.save()).data)

    def delete(self, request, pk):
        banner = get_object_or_404(CampaignBanner, pk=pk)
        delete_media(banner.media_public_id, banner.media_type)
        banner.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminInquiryListView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        qs = Inquiry.objects.select_related("product").all()
        if status_f := request.query_params.get("status"):
            if status_f != "all":
                qs = qs.filter(status=status_f)
        if type_f := request.query_params.get("type"):
            if type_f != "all":
                qs = qs.filter(inquiry_type=type_f)
        if search := request.query_params.get("search"):
            qs = qs.filter(
                Q(full_name__icontains=search)
                | Q(email__icontains=search)
                | Q(phone__icontains=search)
                | Q(message__icontains=search)
                | Q(subject__icontains=search)
            )
        paginator = StandardResultsPagination()
        page = paginator.paginate_queryset(qs, request)
        resp = paginator.get_paginated_response(InquiryAdminSerializer(page, many=True).data)
        resp.data["unread_count"] = Inquiry.objects.filter(is_read=False).count()
        return resp


class AdminInquiryDetailView(APIView):
    permission_classes = [IsAdminStaff]

    def patch(self, request, pk):
        inquiry = get_object_or_404(Inquiry, pk=pk)
        allowed = {"status", "admin_notes", "is_read"}
        data = {k: v for k, v in request.data.items() if k in allowed}
        serializer = InquiryAdminSerializer(inquiry, data=data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(InquiryAdminSerializer(inquiry).data)

    def delete(self, request, pk):
        inquiry = get_object_or_404(Inquiry, pk=pk)
        inquiry.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminInquiryExportCSVView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="inquiries.csv"'
        writer = csv.writer(response)
        writer.writerow(["ID", "Date", "Name", "Email", "Phone", "Type", "Product", "Status", "Message", "Admin Notes"])
        for inq in Inquiry.objects.select_related("product").all():
            writer.writerow([
                inq.id,
                inq.created_at.strftime("%Y-%m-%d %H:%M"),
                inq.full_name,
                inq.email,
                inq.phone,
                inq.get_inquiry_type_display(),
                inq.product.name if inq.product else "",
                inq.get_status_display(),
                inq.message,
                inq.admin_notes,
            ])
        return response


class AdminAppointmentListView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        qs = Appointment.objects.select_related("store").all()
        if status_f := request.query_params.get("status"):
            if status_f != "all":
                qs = qs.filter(status=status_f)
        if search := request.query_params.get("search"):
            qs = qs.filter(
                Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
                | Q(email__icontains=search)
                | Q(phone__icontains=search)
            )
        paginator = StandardResultsPagination()
        page = paginator.paginate_queryset(qs, request)
        return paginator.get_paginated_response(AppointmentAdminSerializer(page, many=True).data)


class AdminAppointmentDetailView(APIView):
    permission_classes = [IsAdminStaff]

    def patch(self, request, pk):
        appt = get_object_or_404(Appointment, pk=pk)
        allowed = {"status", "admin_notes", "is_read", "preferred_date", "preferred_slot"}
        data = {k: v for k, v in request.data.items() if k in allowed}
        serializer = AppointmentAdminSerializer(appt, data=data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(AppointmentAdminSerializer(appt).data)

    def delete(self, request, pk):
        appt = get_object_or_404(Appointment, pk=pk)
        appt.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminOrderListView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        qs = Order.objects.prefetch_related("items").all()
        if status_f := request.query_params.get("status"):
            if status_f != "all":
                qs = qs.filter(status=status_f)
        if search := request.query_params.get("search"):
            qs = qs.filter(
                Q(order_number__icontains=search)
                | Q(customer_name__icontains=search)
                | Q(customer_email__icontains=search)
                | Q(customer_phone__icontains=search)
            )
        paginator = StandardResultsPagination()
        page = paginator.paginate_queryset(qs, request)
        return paginator.get_paginated_response(OrderSerializer(page, many=True).data)


class AdminOrderDetailView(APIView):
    permission_classes = [IsAdminStaff]

    def patch(self, request, pk):
        order = get_object_or_404(Order, pk=pk)
        allowed = {"status", "payment_status", "admin_notes", "is_read"}
        data = {k: v for k, v in request.data.items() if k in allowed}
        serializer = OrderSerializer(order, data=data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(OrderSerializer(order).data)


class AdminBoutiqueListCreateView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        return Response(BoutiqueStoreSerializer(BoutiqueStore.objects.all(), many=True).data)

    def post(self, request):
        serializer = BoutiqueStoreSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(BoutiqueStoreSerializer(serializer.save()).data, status=status.HTTP_201_CREATED)


class AdminBoutiqueDetailView(APIView):
    permission_classes = [IsAdminStaff]

    def patch(self, request, pk):
        store = get_object_or_404(BoutiqueStore, pk=pk)
        serializer = BoutiqueStoreSerializer(store, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        return Response(BoutiqueStoreSerializer(serializer.save()).data)

    def delete(self, request, pk):
        store = get_object_or_404(BoutiqueStore, pk=pk)
        store.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminNewsletterListView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        qs = NewsletterSubscriber.objects.all()
        return Response(NewsletterSubscriberSerializer(qs, many=True).data)

    def delete(self, request, pk=None):
        return Response(status=status.HTTP_405_METHOD_NOT_ALLOWED)
