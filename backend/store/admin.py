from django.contrib import admin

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


class ProductMediaInline(admin.TabularInline):
    model = ProductMedia
    extra = 1


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("sku", "name", "category", "collection", "metal_type", "price", "stock_quantity", "is_active")
    list_filter = ("category", "collection", "metal_type", "stone_type", "is_active", "is_featured")
    search_fields = ("sku", "name", "short_description")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [ProductMediaInline, ProductVariantInline]


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("product_name", "size_label", "unit_price", "quantity", "line_total")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("order_number", "customer_name", "total_amount", "payment_mode", "status", "created_at")
    list_filter = ("status", "payment_mode", "payment_status")
    search_fields = ("order_number", "customer_name", "customer_email", "customer_phone")
    inlines = [OrderItemInline]


@admin.register(Inquiry)
class InquiryAdmin(admin.ModelAdmin):
    list_display = ("full_name", "email", "inquiry_type", "product", "status", "is_read", "created_at")
    list_filter = ("status", "inquiry_type", "is_read")
    search_fields = ("full_name", "email", "phone", "message")


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ("first_name", "last_name", "phone", "category", "store", "preferred_date", "status")
    list_filter = ("status", "consultation_type", "store")
    search_fields = ("first_name", "last_name", "email", "phone")


admin.site.register(BrandSettings)
admin.site.register(Category)
admin.site.register(Collection)
admin.site.register(CampaignBanner)
admin.site.register(BoutiqueStore)
admin.site.register(NewsletterSubscriber)
admin.site.register(WishlistItem)
