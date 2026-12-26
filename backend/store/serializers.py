from django.contrib.auth import get_user_model
from rest_framework import serializers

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
    ProductMedia,
    ProductVariant,
    WishlistItem,
)

User = get_user_model()


class BrandSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = BrandSettings
        fields = [
            "id",
            "brand_name",
            "brand_tagline",
            "logo_url",
            "accent_color",
            "announcement_enabled",
            "announcement_text",
            "announcement_link_label",
            "announcement_link_url",
            "support_email",
            "support_phone",
            "support_hours",
            "whatsapp_number",
            "currency_symbol",
            "meta_description",
            "instagram_url",
            "facebook_url",
            "youtube_url",
            "updated_at",
        ]
        read_only_fields = ["id", "updated_at"]


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "image_url",
            "nav_group",
            "show_on_homepage",
            "is_active",
            "sort_order",
            "product_count",
        ]


class CollectionSerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Collection
        fields = [
            "id",
            "name",
            "slug",
            "subtitle",
            "description",
            "image_url",
            "is_featured",
            "is_active",
            "sort_order",
            "product_count",
        ]


class ProductMediaSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductMedia
        fields = ["id", "url", "public_id", "media_type", "alt_text", "is_primary", "sort_order"]


class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = ["id", "size_label", "stock_quantity", "price_override", "is_available"]


class ProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    collection_name = serializers.CharField(source="collection.name", read_only=True, default="")
    collection_slug = serializers.CharField(source="collection.slug", read_only=True, default="")
    primary_image = serializers.SerializerMethodField()
    has_video = serializers.SerializerMethodField()
    is_wishlisted = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "sku",
            "name",
            "slug",
            "category",
            "category_name",
            "category_slug",
            "collection",
            "collection_name",
            "collection_slug",
            "short_description",
            "price",
            "compare_at_price",
            "metal_type",
            "stone_type",
            "diamond_carat",
            "country_of_origin",
            "gender",
            "is_featured",
            "is_new_arrival",
            "is_bestseller",
            "is_inquiry_only",
            "is_active",
            "stock_quantity",
            "primary_image",
            "has_video",
            "is_wishlisted",
            "view_count",
            "created_at",
        ]

    def get_primary_image(self, obj):
        media_list = list(obj.media.all())
        primary = next((m for m in media_list if m.media_type == "image" and m.is_primary), None)
        if not primary:
            primary = next((m for m in media_list if m.media_type == "image"), None)
        return primary.url if primary else ""

    def get_has_video(self, obj):
        return any(m.media_type == "video" for m in obj.media.all())

    def get_is_wishlisted(self, obj):
        ids = self.context.get("wishlist_ids")
        return bool(ids and obj.id in ids)


class ProductDetailSerializer(ProductListSerializer):
    media = ProductMediaSerializer(many=True, read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + [
            "description",
            "metal_weight_grams",
            "bis_hallmark",
            "package_contents",
            "delivery_info",
            "media",
            "variants",
            "updated_at",
        ]


class ProductAdminWriteSerializer(serializers.ModelSerializer):
    variants = ProductVariantSerializer(many=True, required=False)

    class Meta:
        model = Product
        fields = [
            "id",
            "sku",
            "name",
            "slug",
            "category",
            "collection",
            "short_description",
            "description",
            "price",
            "compare_at_price",
            "metal_type",
            "stone_type",
            "diamond_carat",
            "metal_weight_grams",
            "country_of_origin",
            "bis_hallmark",
            "package_contents",
            "delivery_info",
            "gender",
            "is_featured",
            "is_new_arrival",
            "is_bestseller",
            "is_inquiry_only",
            "is_active",
            "stock_quantity",
            "variants",
        ]
        read_only_fields = ["id"]

    def validate_price(self, value):
        if value < 0:
            raise serializers.ValidationError("Price cannot be negative.")
        return value

    def create(self, validated_data):
        variants_data = validated_data.pop("variants", [])
        product = Product.objects.create(**validated_data)
        for v in variants_data:
            ProductVariant.objects.create(product=product, **v)
        return product

    def update(self, instance, validated_data):
        variants_data = validated_data.pop("variants", None)
        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        instance.save()
        if variants_data is not None:
            instance.variants.all().delete()
            for v in variants_data:
                ProductVariant.objects.create(product=instance, **v)
        return instance


class CampaignBannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = CampaignBanner
        fields = [
            "id",
            "title",
            "subtitle",
            "placement",
            "media_url",
            "media_public_id",
            "media_type",
            "poster_url",
            "cta_label",
            "cta_url",
            "is_active",
            "sort_order",
            "created_at",
        ]


class BoutiqueStoreSerializer(serializers.ModelSerializer):
    class Meta:
        model = BoutiqueStore
        fields = [
            "id",
            "name",
            "city",
            "address",
            "phone",
            "email",
            "hours",
            "map_url",
            "is_active",
        ]


class InquiryCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Inquiry
        fields = [
            "id",
            "full_name",
            "email",
            "phone",
            "inquiry_type",
            "preferred_contact",
            "product",
            "subject",
            "message",
            "source_page",
        ]
        read_only_fields = ["id"]

    def validate_message(self, value):
        if len(value.strip()) < 5:
            raise serializers.ValidationError("Please share a few details about your inquiry.")
        return value.strip()


class InquiryAdminSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True, default="")
    product_sku = serializers.CharField(source="product.sku", read_only=True, default="")
    product_slug = serializers.CharField(source="product.slug", read_only=True, default="")
    inquiry_type_label = serializers.CharField(source="get_inquiry_type_display", read_only=True)
    status_label = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Inquiry
        fields = [
            "id",
            "full_name",
            "email",
            "phone",
            "inquiry_type",
            "inquiry_type_label",
            "preferred_contact",
            "product",
            "product_name",
            "product_sku",
            "product_slug",
            "subject",
            "message",
            "status",
            "status_label",
            "admin_notes",
            "is_read",
            "source_page",
            "created_at",
            "updated_at",
        ]


class AppointmentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appointment
        fields = [
            "id",
            "title",
            "first_name",
            "last_name",
            "email",
            "phone",
            "preferred_contact",
            "preferred_date",
            "preferred_slot",
            "category",
            "collection",
            "store",
            "consultation_type",
            "message",
        ]
        read_only_fields = ["id"]


class AppointmentAdminSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(read_only=True)
    store_name = serializers.CharField(source="store.name", read_only=True, default="Virtual / Online")
    store_city = serializers.CharField(source="store.city", read_only=True, default="")
    status_label = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Appointment
        fields = [
            "id",
            "title",
            "first_name",
            "last_name",
            "full_name",
            "email",
            "phone",
            "preferred_contact",
            "preferred_date",
            "preferred_slot",
            "category",
            "collection",
            "store",
            "store_name",
            "store_city",
            "consultation_type",
            "message",
            "status",
            "status_label",
            "admin_notes",
            "is_read",
            "created_at",
            "updated_at",
        ]


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = [
            "id",
            "product",
            "product_name",
            "product_sku",
            "image_url",
            "size_label",
            "unit_price",
            "quantity",
            "line_total",
        ]


class OrderCreateItemInputSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    size_label = serializers.CharField(max_length=40, default="OS")
    quantity = serializers.IntegerField(min_value=1, max_value=20)


class OrderCreateSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=140)
    customer_email = serializers.EmailField()
    customer_phone = serializers.CharField(max_length=40)
    address_line = serializers.CharField()
    city = serializers.CharField(max_length=80)
    state = serializers.CharField(max_length=80)
    postal_code = serializers.CharField(max_length=20)
    gift_message = serializers.CharField(required=False, allow_blank=True, default="")
    gift_wrap = serializers.BooleanField(default=True)
    payment_mode = serializers.ChoiceField(
        choices=["request", "cod", "razorpay"], default="request"
    )
    items = OrderCreateItemInputSerializer(many=True, allow_empty=False)


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_label = serializers.CharField(source="get_status_display", read_only=True)
    payment_mode_label = serializers.CharField(source="get_payment_mode_display", read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "customer_name",
            "customer_email",
            "customer_phone",
            "address_line",
            "city",
            "state",
            "postal_code",
            "gift_message",
            "gift_wrap",
            "payment_mode",
            "payment_mode_label",
            "payment_status",
            "subtotal_amount",
            "tax_amount",
            "total_amount",
            "status",
            "status_label",
            "admin_notes",
            "is_read",
            "items",
            "created_at",
            "updated_at",
        ]


class WishlistItemSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)

    class Meta:
        model = WishlistItem
        fields = ["id", "product", "created_at"]


class NewsletterSubscriberSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsletterSubscriber
        fields = ["id", "email", "consent", "is_active", "created_at"]
        read_only_fields = ["id", "is_active", "created_at"]

    def validate_consent(self, value):
        if not value:
            raise serializers.ValidationError("Please accept the Privacy Policy to subscribe.")
        return value


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "email", "username", "first_name", "last_name", "full_name", "is_staff", "date_joined"]
        read_only_fields = ["id", "is_staff", "date_joined"]

    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip() or obj.username


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    first_name = serializers.CharField(max_length=80)
    last_name = serializers.CharField(max_length=80, required=False, allow_blank=True, default="")
    password = serializers.CharField(min_length=8, write_only=True)

    def validate_email(self, value):
        email = value.strip().lower()
        if User.objects.filter(email__iexact=email).exists() or User.objects.filter(username__iexact=email).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return email

    def create(self, validated_data):
        email = validated_data["email"].strip().lower()
        return User.objects.create_user(
            username=email,
            email=email,
            first_name=validated_data["first_name"].strip(),
            last_name=validated_data.get("last_name", "").strip(),
            password=validated_data["password"],
        )
