"""Core database models for Your Name Jewellery e-commerce & advertising platform."""
import uuid
from decimal import Decimal

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.utils.text import slugify


class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class BrandSettings(TimeStampedModel):
    """Singleton settings editable from the Admin Dashboard (name, logo, announcements, contact)."""

    brand_name = models.CharField(max_length=120, default="Your Name")
    brand_tagline = models.CharField(
        max_length=255,
        default="Timeless Fine Jewellery & Bespoke Craftsmanship",
    )
    logo_url = models.URLField(max_length=500, blank=True, default="")
    logo_public_id = models.CharField(max_length=255, blank=True, default="")
    accent_color = models.CharField(max_length=20, default="#81D8D0")
    announcement_enabled = models.BooleanField(default=True)
    announcement_text = models.CharField(
        max_length=200,
        default="Complimentary Signature Gift Wrapping & Insured Shipping Across India",
    )
    announcement_link_label = models.CharField(max_length=80, default="Explore Now")
    announcement_link_url = models.CharField(max_length=255, default="/collections")
    support_email = models.EmailField(default="concierge@yourname.com")
    support_phone = models.CharField(max_length=40, default="+91 98765 43210")
    support_hours = models.CharField(max_length=120, default="Daily, 11:00 AM – 8:00 PM IST")
    whatsapp_number = models.CharField(max_length=40, blank=True, default="+919876543210")
    currency_symbol = models.CharField(max_length=8, default="₹")
    meta_description = models.TextField(
        blank=True,
        default="Discover iconic diamond, gold, and platinum fine jewellery crafted for life's most meaningful celebrations.",
    )
    instagram_url = models.URLField(max_length=300, blank=True, default="")
    facebook_url = models.URLField(max_length=300, blank=True, default="")
    youtube_url = models.URLField(max_length=300, blank=True, default="")

    class Meta:
        verbose_name = "Brand Settings"
        verbose_name_plural = "Brand Settings"

    def __str__(self):
        return self.brand_name

    @classmethod
    def get_solo(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class Category(TimeStampedModel):
    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    description = models.TextField(blank=True, default="")
    image_url = models.URLField(max_length=500, blank=True, default="")
    image_public_id = models.CharField(max_length=255, blank=True, default="")
    nav_group = models.CharField(
        max_length=40,
        choices=[
            ("jewelry", "Jewelry"),
            ("gifts", "Gifts"),
            ("celebration", "Love & Celebration"),
            ("home", "Home & Accessories"),
            ("mens", "Men's"),
        ],
        default="jewelry",
    )
    show_on_homepage = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True, db_index=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "name"]
        verbose_name_plural = "Categories"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Collection(TimeStampedModel):
    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    subtitle = models.CharField(max_length=255, blank=True, default="")
    description = models.TextField(blank=True, default="")
    image_url = models.URLField(max_length=500, blank=True, default="")
    image_public_id = models.CharField(max_length=255, blank=True, default="")
    is_featured = models.BooleanField(default=False, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Product(TimeStampedModel):
    METAL_CHOICES = [
        ("Rose Gold", "18K Rose Gold"),
        ("Yellow Gold", "18K Yellow Gold"),
        ("White Gold", "18K White Gold"),
        ("Platinum", "Platinum 950"),
        ("Sterling Silver", "Sterling Silver"),
        ("Two-Tone Gold", "Two-Tone Gold"),
    ]
    STONE_CHOICES = [
        ("Diamond", "Natural Diamond"),
        ("Lab Diamond", "Lab-Grown Diamond"),
        ("Pearl", "South Sea Pearl"),
        ("Aquamarine", "Aquamarine / Tourmaline"),
        ("Emerald", "Emerald"),
        ("Sapphire", "Sapphire"),
        ("Ruby", "Ruby"),
        ("No Stone", "No Gemstone"),
    ]

    sku = models.CharField(max_length=60, unique=True, db_index=True)
    name = models.CharField(max_length=200, db_index=True)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    category = models.ForeignKey(
        Category, on_delete=models.PROTECT, related_name="products"
    )
    collection = models.ForeignKey(
        Collection,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="products",
    )
    short_description = models.CharField(max_length=320, blank=True, default="")
    description = models.TextField(blank=True, default="")
    price = models.DecimalField(
        max_digits=12, decimal_places=2, validators=[MinValueValidator(Decimal("0.00"))], db_index=True
    )
    compare_at_price = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )
    metal_type = models.CharField(max_length=40, choices=METAL_CHOICES, default="Rose Gold", db_index=True)
    stone_type = models.CharField(max_length=40, choices=STONE_CHOICES, default="Diamond", db_index=True)
    diamond_carat = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    metal_weight_grams = models.DecimalField(max_digits=7, decimal_places=2, null=True, blank=True)
    country_of_origin = models.CharField(max_length=80, default="India")
    # BIS Hallmark & luxury compliance disclosures (inspired by tiffany.co.in PDP accordions)
    bis_hallmark = models.CharField(max_length=120, default="BIS 750 (18K) Hallmarked")
    package_contents = models.CharField(
        max_length=255,
        default="1 Jewellery Piece, Signature Blue Box, Certificate of Authenticity, Care Guide",
    )
    delivery_info = models.CharField(
        max_length=255,
        default="Complimentary insured express delivery in 3–5 business days. 7-day easy returns.",
    )
    gender = models.CharField(
        max_length=20,
        choices=[("women", "Women"), ("men", "Men"), ("unisex", "Unisex")],
        default="women",
    )
    is_featured = models.BooleanField(default=False, db_index=True)
    is_new_arrival = models.BooleanField(default=False, db_index=True)
    is_bestseller = models.BooleanField(default=False, db_index=True)
    is_inquiry_only = models.BooleanField(
        default=False, help_text="Hide Add to Bag and show only Request Price / Inquiry CTA"
    )
    is_active = models.BooleanField(default=True, db_index=True)
    view_count = models.PositiveIntegerField(default=0)
    stock_quantity = models.PositiveIntegerField(default=5)

    class Meta:
        ordering = ["-is_featured", "-created_at"]
        indexes = [
            models.Index(fields=["is_active", "category"]),
            models.Index(fields=["is_active", "collection"]),
            models.Index(fields=["is_active", "price"]),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.name)
            candidate = base
            idx = 1
            while Product.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
                idx += 1
                candidate = f"{base}-{idx}"
            self.slug = candidate
        super().save(*args, **kwargs)

    @property
    def primary_image_url(self) -> str:
        first_img = self.media.filter(media_type="image").order_by("-is_primary", "sort_order").first()
        return first_img.url if first_img else ""

    def __str__(self):
        return f"{self.name} ({self.sku})"


class ProductMedia(TimeStampedModel):
    MEDIA_TYPES = [("image", "Image"), ("video", "Video")]

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="media")
    url = models.CharField(max_length=600)
    public_id = models.CharField(max_length=255, blank=True, default="")
    media_type = models.CharField(max_length=10, choices=MEDIA_TYPES, default="image")
    alt_text = models.CharField(max_length=200, blank=True, default="")
    is_primary = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["-is_primary", "sort_order", "id"]

    def __str__(self):
        return f"{self.product.sku} — {self.media_type}"


class ProductVariant(TimeStampedModel):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="variants")
    size_label = models.CharField(max_length=40, help_text="e.g. 5, 5.5, 6, 16 in, OS")
    stock_quantity = models.PositiveIntegerField(default=3)
    price_override = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    is_available = models.BooleanField(default=True)

    class Meta:
        unique_together = ("product", "size_label")
        ordering = ["id"]

    def __str__(self):
        return f"{self.product.sku} — {self.size_label}"


class CampaignBanner(TimeStampedModel):
    """Advertising & Editorial banners powering the homepage and campaigns."""

    PLACEMENT_CHOICES = [
        ("hero", "Homepage Hero Banner"),
        ("editorial_pair", "Homepage 2-Column Editorial Grid"),
        ("split_story", "Homepage 50/50 Editorial Split"),
        ("split_appointment", "Homepage 50/50 Appointment Split"),
        ("experience_card", "Homepage 3-Column Experience Card"),
        ("promo_pill", "Floating Promo Pill"),
    ]

    title = models.CharField(max_length=180)
    subtitle = models.TextField(blank=True, default="")
    placement = models.CharField(max_length=32, choices=PLACEMENT_CHOICES, db_index=True)
    media_url = models.CharField(max_length=600)
    media_public_id = models.CharField(max_length=255, blank=True, default="")
    media_type = models.CharField(
        max_length=10, choices=[("image", "Image"), ("video", "Video")], default="image"
    )
    poster_url = models.CharField(max_length=600, blank=True, default="")
    cta_label = models.CharField(max_length=80, default="Explore Now")
    cta_url = models.CharField(max_length=255, default="/collections")
    is_active = models.BooleanField(default=True, db_index=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["placement", "sort_order", "-created_at"]

    def __str__(self):
        return f"[{self.get_placement_display()}] {self.title}"


class BoutiqueStore(TimeStampedModel):
    name = models.CharField(max_length=160)
    city = models.CharField(max_length=80, db_index=True)
    address = models.TextField()
    phone = models.CharField(max_length=40)
    email = models.EmailField(blank=True, default="")
    hours = models.CharField(max_length=120, default="Daily, 11:00 AM – 9:00 PM")
    map_url = models.URLField(max_length=500, blank=True, default="")
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["city", "name"]

    def __str__(self):
        return f"{self.name} ({self.city})"


class Inquiry(TimeStampedModel):
    """Customer inquiries — visible & actionable inside Admin Dashboard."""

    TYPE_CHOICES = [
        ("general", "General Inquiry"),
        ("product", "Product Inquiry"),
        ("custom_order", "Bespoke / Custom Design"),
        ("bridal", "Bridal & Engagement"),
        ("advertising", "Press & Advertising"),
        ("support", "Order Support"),
    ]
    STATUS_CHOICES = [
        ("new", "New"),
        ("in_progress", "In Progress"),
        ("contacted", "Contacted"),
        ("resolved", "Resolved"),
        ("archived", "Archived"),
    ]
    CONTACT_CHOICES = [
        ("email", "Email"),
        ("phone", "Telephone"),
        ("both", "Telephone & Email"),
        ("whatsapp", "WhatsApp"),
    ]

    full_name = models.CharField(max_length=140)
    email = models.EmailField()
    phone = models.CharField(max_length=40, blank=True, default="")
    inquiry_type = models.CharField(max_length=30, choices=TYPE_CHOICES, default="general", db_index=True)
    preferred_contact = models.CharField(max_length=20, choices=CONTACT_CHOICES, default="both")
    product = models.ForeignKey(
        Product, on_delete=models.SET_NULL, null=True, blank=True, related_name="inquiries"
    )
    subject = models.CharField(max_length=200, blank=True, default="")
    message = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="new", db_index=True)
    admin_notes = models.TextField(blank=True, default="")
    is_read = models.BooleanField(default=False, db_index=True)
    source_page = models.CharField(max_length=255, blank=True, default="")

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "Inquiries"

    def __str__(self):
        return f"{self.full_name} — {self.get_inquiry_type_display()} ({self.status})"


class Appointment(TimeStampedModel):
    STATUS_CHOICES = [
        ("pending", "Pending Confirmation"),
        ("confirmed", "Confirmed"),
        ("completed", "Completed"),
        ("cancelled", "Cancelled"),
    ]

    title = models.CharField(max_length=16, blank=True, default="Ms.")
    first_name = models.CharField(max_length=80)
    last_name = models.CharField(max_length=80)
    email = models.EmailField()
    phone = models.CharField(max_length=40)
    preferred_contact = models.CharField(max_length=20, default="both")
    preferred_date = models.DateField(null=True, blank=True)
    preferred_slot = models.CharField(max_length=60, default="11:00 AM – 4:00 PM")
    category = models.CharField(max_length=100, default="Fine Jewelry")
    collection = models.CharField(max_length=100, default="Any Collection")
    store = models.ForeignKey(
        BoutiqueStore, on_delete=models.SET_NULL, null=True, blank=True, related_name="appointments"
    )
    consultation_type = models.CharField(
        max_length=30,
        choices=[("in_store", "In-Boutique Visit"), ("virtual", "Virtual Consultation")],
        default="in_store",
    )
    message = models.TextField(blank=True, default="")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending", db_index=True)
    admin_notes = models.TextField(blank=True, default="")
    is_read = models.BooleanField(default=False, db_index=True)

    class Meta:
        ordering = ["-created_at"]

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    def __str__(self):
        return f"{self.full_name} — {self.preferred_date} ({self.status})"


class Order(TimeStampedModel):
    STATUS_CHOICES = [
        ("pending", "Pending Confirmation"),
        ("confirmed", "Confirmed"),
        ("crafting", "Preparing / Crafting"),
        ("shipped", "Insured Dispatch"),
        ("delivered", "Delivered"),
        ("cancelled", "Cancelled"),
    ]
    PAYMENT_MODE_CHOICES = [
        ("cod", "Pay on Delivery / Boutique"),
        ("request", "Order Request (Advisor Follow-up)"),
        ("razorpay", "Online Payment (Razorpay)"),
    ]

    order_number = models.CharField(max_length=32, unique=True, editable=False, db_index=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="orders"
    )
    customer_name = models.CharField(max_length=140)
    customer_email = models.EmailField()
    customer_phone = models.CharField(max_length=40)
    address_line = models.TextField()
    city = models.CharField(max_length=80)
    state = models.CharField(max_length=80)
    postal_code = models.CharField(max_length=20)
    gift_message = models.TextField(blank=True, default="")
    gift_wrap = models.BooleanField(default=True)
    payment_mode = models.CharField(max_length=20, choices=PAYMENT_MODE_CHOICES, default="request")
    payment_status = models.CharField(
        max_length=20,
        choices=[("pending", "Pending"), ("paid", "Paid"), ("failed", "Failed")],
        default="pending",
    )
    subtotal_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0.00"))
    tax_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0.00"))
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0.00"))
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending", db_index=True)
    admin_notes = models.TextField(blank=True, default="")
    is_read = models.BooleanField(default=False, db_index=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.order_number:
            self.order_number = f"YN-{uuid.uuid4().hex[:8].upper()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.order_number} — {self.customer_name}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True, blank=True)
    product_name = models.CharField(max_length=200)
    product_sku = models.CharField(max_length=60, blank=True, default="")
    image_url = models.CharField(max_length=600, blank=True, default="")
    size_label = models.CharField(max_length=40, default="OS")
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)
    quantity = models.PositiveIntegerField(default=1, validators=[MinValueValidator(1)])
    line_total = models.DecimalField(max_digits=12, decimal_places=2)

    def __str__(self):
        return f"{self.product_name} × {self.quantity}"


class WishlistItem(TimeStampedModel):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="wishlist")
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="wishlisted_by")

    class Meta:
        unique_together = ("user", "product")
        ordering = ["-created_at"]


class NewsletterSubscriber(TimeStampedModel):
    email = models.EmailField(unique=True)
    consent = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.email
