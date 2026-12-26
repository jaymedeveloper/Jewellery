"""Public storefront API views."""
from decimal import Decimal

from django.conf import settings
from django.core.cache import cache
from django.db import transaction
from django.db.models import Count, F, Q
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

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
    OrderItem,
    Product,
    WishlistItem,
)
from .notifications import (
    notify_admin_new_appointment,
    notify_admin_new_inquiry,
    notify_admin_new_order,
)
from .pagination import StandardResultsPagination
from .serializers import (
    AppointmentCreateSerializer,
    BoutiqueStoreSerializer,
    BrandSettingsSerializer,
    CampaignBannerSerializer,
    CategorySerializer,
    CollectionSerializer,
    InquiryCreateSerializer,
    NewsletterSubscriberSerializer,
    OrderCreateSerializer,
    OrderSerializer,
    ProductDetailSerializer,
    ProductListSerializer,
    WishlistItemSerializer,
)


def _get_wishlist_ids(user):
    if user and user.is_authenticated:
        return set(WishlistItem.objects.filter(user=user).values_list("product_id", flat=True))
    return set()


class HealthCheckView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        db_engine = settings.DATABASES["default"]["ENGINE"].split(".")[-1]
        return Response(
            {
                "status": "ok",
                "database": "neondb-postgres" if "postgres" in db_engine else "sqlite-dev",
                "media_storage": "cloudinary" if settings.USE_CLOUDINARY else "local",
            }
        )


class BrandSettingsPublicView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        data = cache.get("public_brand_settings")
        if data is None:
            data = BrandSettingsSerializer(BrandSettings.get_solo()).data
            cache.set("public_brand_settings", data, 120)
        return Response(data)


class HomePageView(APIView):
    """Aggregated single-roundtrip homepage payload for fastest luxury first paint."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        wishlist_ids = _get_wishlist_ids(request.user)
        banners = CampaignBanner.objects.filter(is_active=True)

        grouped_banners = {
            "hero": [],
            "editorial_pair": [],
            "split_story": [],
            "split_appointment": [],
            "experience_card": [],
            "promo_pill": [],
        }
        for b in banners:
            if b.placement in grouped_banners:
                grouped_banners[b.placement].append(CampaignBannerSerializer(b).data)

        featured_qs = (
            Product.objects.filter(is_active=True, is_featured=True)
            .select_related("category", "collection")
            .prefetch_related("media")[:10]
        )
        new_arrivals_qs = (
            Product.objects.filter(is_active=True, is_new_arrival=True)
            .select_related("category", "collection")
            .prefetch_related("media")[:8]
        )
        categories_qs = (
            Category.objects.filter(is_active=True, show_on_homepage=True)
            .annotate(product_count=Count("products", filter=Q(products__is_active=True)))
            .order_by("sort_order", "name")[:6]
        )
        collections_qs = (
            Collection.objects.filter(is_active=True, is_featured=True)
            .annotate(product_count=Count("products", filter=Q(products__is_active=True)))
            .order_by("sort_order", "name")[:8]
        )

        ctx = {"wishlist_ids": wishlist_ids, "request": request}
        return Response(
            {
                "brand": BrandSettingsSerializer(BrandSettings.get_solo()).data,
                "banners": grouped_banners,
                "featured_products": ProductListSerializer(featured_qs, many=True, context=ctx).data,
                "new_arrivals": ProductListSerializer(new_arrivals_qs, many=True, context=ctx).data,
                "categories": CategorySerializer(categories_qs, many=True).data,
                "collections": CollectionSerializer(collections_qs, many=True).data,
            }
        )


class CategoryListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        qs = (
            Category.objects.filter(is_active=True)
            .annotate(product_count=Count("products", filter=Q(products__is_active=True)))
            .order_by("sort_order", "name")
        )
        return Response(CategorySerializer(qs, many=True).data)


class CollectionListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        qs = (
            Collection.objects.filter(is_active=True)
            .annotate(product_count=Count("products", filter=Q(products__is_active=True)))
            .order_by("sort_order", "name")
        )
        return Response(CollectionSerializer(qs, many=True).data)


class ProductListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        qs = (
            Product.objects.filter(is_active=True)
            .select_related("category", "collection")
            .prefetch_related("media")
        )

        p = request.query_params
        if category := p.get("category"):
            slugs = [s.strip() for s in category.split(",") if s.strip()]
            qs = qs.filter(category__slug__in=slugs)
        if collection := p.get("collection"):
            slugs = [s.strip() for s in collection.split(",") if s.strip()]
            qs = qs.filter(collection__slug__in=slugs)
        if metal := p.get("metal"):
            metals = [m.strip() for m in metal.split(",") if m.strip()]
            qs = qs.filter(metal_type__in=metals)
        if stone := p.get("stone"):
            stones = [s.strip() for s in stone.split(",") if s.strip()]
            qs = qs.filter(stone_type__in=stones)
        if origin := p.get("origin"):
            origins = [o.strip() for o in origin.split(",") if o.strip()]
            qs = qs.filter(country_of_origin__in=origins)
        if gender := p.get("gender"):
            qs = qs.filter(gender__in=[gender, "unisex"])
        if p.get("featured") == "true":
            qs = qs.filter(is_featured=True)
        if p.get("new_arrival") == "true":
            qs = qs.filter(is_new_arrival=True)
        if p.get("bestseller") == "true":
            qs = qs.filter(is_bestseller=True)
        if min_price := p.get("min_price"):
            try:
                qs = qs.filter(price__gte=Decimal(min_price))
            except Exception:
                pass
        if max_price := p.get("max_price"):
            try:
                qs = qs.filter(price__lte=Decimal(max_price))
            except Exception:
                pass
        if search := p.get("search"):
            s = search.strip()
            qs = qs.filter(
                Q(name__icontains=s)
                | Q(sku__icontains=s)
                | Q(short_description__icontains=s)
                | Q(collection__name__icontains=s)
                | Q(category__name__icontains=s)
                | Q(metal_type__icontains=s)
                | Q(stone_type__icontains=s)
            )

        sort_map = {
            "recommended": ["-is_featured", "-is_bestseller", "-created_at"],
            "newest": ["-is_new_arrival", "-created_at"],
            "price_asc": ["price", "-created_at"],
            "price_desc": ["-price", "-created_at"],
            "popular": ["-view_count", "-is_featured"],
        }
        order_by = sort_map.get(p.get("sort", "recommended"), sort_map["recommended"])
        qs = qs.order_by(*order_by)

        paginator = StandardResultsPagination()
        page = paginator.paginate_queryset(qs, request)
        ctx = {"wishlist_ids": _get_wishlist_ids(request.user), "request": request}
        serializer = ProductListSerializer(page, many=True, context=ctx)
        resp = paginator.get_paginated_response(serializer.data)

        # Attach available filter facets cleanly
        resp.data["facets"] = {
            "metals": list(
                Product.objects.filter(is_active=True)
                .values_list("metal_type", flat=True)
                .distinct()
                .order_by("metal_type")
            ),
            "stones": list(
                Product.objects.filter(is_active=True)
                .values_list("stone_type", flat=True)
                .distinct()
                .order_by("stone_type")
            ),
            "origins": list(
                Product.objects.filter(is_active=True)
                .values_list("country_of_origin", flat=True)
                .distinct()
                .order_by("country_of_origin")
            ),
        }
        return resp


class ProductDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, slug):
        product = get_object_or_404(
            Product.objects.filter(is_active=True)
            .select_related("category", "collection")
            .prefetch_related("media", "variants"),
            slug=slug,
        )
        # Non-blocking view counter increment
        Product.objects.filter(pk=product.pk).update(view_count=F("view_count") + 1)

        related_qs = (
            Product.objects.filter(is_active=True, category=product.category)
            .exclude(pk=product.pk)
            .select_related("category", "collection")
            .prefetch_related("media")[:4]
        )
        ctx = {"wishlist_ids": _get_wishlist_ids(request.user), "request": request}
        return Response(
            {
                "product": ProductDetailSerializer(product, context=ctx).data,
                "related": ProductListSerializer(related_qs, many=True, context=ctx).data,
            }
        )


class BoutiqueStoreListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        qs = BoutiqueStore.objects.filter(is_active=True)
        city = request.query_params.get("city")
        if city and city.lower() != "all":
            qs = qs.filter(city__iexact=city)
        search = request.query_params.get("search")
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(city__icontains=search) | Q(address__icontains=search))
        cities = list(
            BoutiqueStore.objects.filter(is_active=True)
            .values_list("city", flat=True)
            .distinct()
            .order_by("city")
        )
        return Response({"results": BoutiqueStoreSerializer(qs, many=True).data, "cities": cities})


class InquiryCreateView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "inquiry"

    def post(self, request):
        serializer = InquiryCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        inquiry = serializer.save()
        notify_admin_new_inquiry(inquiry)
        return Response(
            {
                "id": inquiry.id,
                "message": "Thank you. A Client Advisor will reach out to you shortly.",
            },
            status=status.HTTP_201_CREATED,
        )


class AppointmentCreateView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "inquiry"

    def post(self, request):
        serializer = AppointmentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        appointment = serializer.save()
        notify_admin_new_appointment(appointment)
        return Response(
            {
                "id": appointment.id,
                "message": "Your private consultation request has been received. Our boutique team will confirm shortly.",
            },
            status=status.HTTP_201_CREATED,
        )


class NewsletterSubscribeView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "inquiry"

    def post(self, request):
        email = (request.data.get("email") or "").strip().lower()
        existing = NewsletterSubscriber.objects.filter(email__iexact=email).first()
        if existing:
            if not existing.is_active:
                existing.is_active = True
                existing.save(update_fields=["is_active"])
            return Response(
                {"message": "You are already subscribed to our latest collections & invitations."},
                status=status.HTTP_200_OK,
            )
        serializer = NewsletterSubscriberSerializer(data={**request.data, "email": email})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": "Welcome. You are now subscribed to exclusive previews and invitations."},
            status=status.HTTP_201_CREATED,
        )


class OrderCreateView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "inquiry"

    @transaction.atomic
    def post(self, request):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        product_ids = [i["product_id"] for i in data["items"]]
        products_map = {
            p.id: p
            for p in Product.objects.filter(id__in=product_ids, is_active=True).prefetch_related("media", "variants")
        }

        if len(products_map) != len(set(product_ids)):
            return Response(
                {"error": "One or more items in your bag are no longer available.", "code": "invalid_cart"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        subtotal = Decimal("0.00")
        order_items_to_create = []
        for entry in data["items"]:
            product = products_map[entry["product_id"]]
            unit_price = product.price
            variant = next((v for v in product.variants.all() if v.size_label == entry["size_label"]), None)
            if variant and variant.price_override is not None:
                unit_price = variant.price_override
            qty = entry["quantity"]
            line_total = unit_price * qty
            subtotal += line_total
            order_items_to_create.append(
                OrderItem(
                    product=product,
                    product_name=product.name,
                    product_sku=product.sku,
                    image_url=product.primary_image_url,
                    size_label=entry["size_label"],
                    unit_price=unit_price,
                    quantity=qty,
                    line_total=line_total,
                )
            )

        # Prices are inclusive of GST (matching Indian luxury retail like tiffany.co.in)
        tax_portion = (subtotal * Decimal("0.03") / Decimal("1.03")).quantize(Decimal("0.01"))
        order = Order.objects.create(
            user=request.user if request.user.is_authenticated else None,
            customer_name=data["customer_name"],
            customer_email=data["customer_email"],
            customer_phone=data["customer_phone"],
            address_line=data["address_line"],
            city=data["city"],
            state=data["state"],
            postal_code=data["postal_code"],
            gift_message=data.get("gift_message", ""),
            gift_wrap=data.get("gift_wrap", True),
            payment_mode=data["payment_mode"],
            subtotal_amount=subtotal,
            tax_amount=tax_portion,
            total_amount=subtotal,
        )
        for oi in order_items_to_create:
            oi.order = order
        OrderItem.objects.bulk_create(order_items_to_create)

        notify_admin_new_order(order)
        return Response(
            {
                "order": OrderSerializer(order).data,
                "message": f"Thank you. Order {order.order_number} has been received and our Client Advisor will confirm shortly.",
            },
            status=status.HTTP_201_CREATED,
        )


class MyOrdersView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        orders = Order.objects.filter(user=request.user).prefetch_related("items")
        return Response(OrderSerializer(orders, many=True).data)


class WishlistView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        qs = WishlistItem.objects.filter(user=request.user).select_related(
            "product", "product__category", "product__collection"
        ).prefetch_related("product__media")
        wishlist_ids = {w.product_id for w in qs}
        return Response(
            WishlistItemSerializer(qs, many=True, context={"wishlist_ids": wishlist_ids, "request": request}).data
        )

    def post(self, request):
        product_id = request.data.get("product_id")
        product = get_object_or_404(Product, id=product_id, is_active=True)
        existing = WishlistItem.objects.filter(user=request.user, product=product).first()
        if existing:
            existing.delete()
            return Response({"wishlisted": False, "product_id": product.id})
        WishlistItem.objects.create(user=request.user, product=product)
        return Response({"wishlisted": True, "product_id": product.id}, status=status.HTTP_201_CREATED)
