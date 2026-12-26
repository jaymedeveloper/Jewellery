from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from . import admin_views, auth_views, views

urlpatterns = [
    # Health & public settings
    path("health/", views.HealthCheckView.as_view(), name="health"),
    path("brand/", views.BrandSettingsPublicView.as_view(), name="brand-settings"),
    path("home/", views.HomePageView.as_view(), name="home"),
    # Catalog
    path("categories/", views.CategoryListView.as_view(), name="categories"),
    path("collections/", views.CollectionListView.as_view(), name="collections"),
    path("products/", views.ProductListView.as_view(), name="products"),
    path("products/<slug:slug>/", views.ProductDetailView.as_view(), name="product-detail"),
    path("stores/", views.BoutiqueStoreListView.as_view(), name="stores"),
    # Conversion & Inquiries
    path("inquiries/", views.InquiryCreateView.as_view(), name="inquiry-create"),
    path("appointments/", views.AppointmentCreateView.as_view(), name="appointment-create"),
    path("newsletter/", views.NewsletterSubscribeView.as_view(), name="newsletter-subscribe"),
    path("orders/", views.OrderCreateView.as_view(), name="order-create"),
    path("my-orders/", views.MyOrdersView.as_view(), name="my-orders"),
    path("wishlist/", views.WishlistView.as_view(), name="wishlist"),
    # Auth (JWT)
    path("auth/register/", auth_views.RegisterView.as_view(), name="auth-register"),
    path("auth/login/", auth_views.LoginView.as_view(), name="auth-login"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("auth/me/", auth_views.MeView.as_view(), name="auth-me"),
    # Admin Dashboard APIs (JWT + is_staff)
    path("admin/stats/", admin_views.AdminDashboardStatsView.as_view(), name="admin-stats"),
    path("admin/brand/", admin_views.AdminBrandSettingsView.as_view(), name="admin-brand"),
    path("admin/upload/", admin_views.AdminMediaUploadView.as_view(), name="admin-upload"),
    path("admin/products/", admin_views.AdminProductListCreateView.as_view(), name="admin-products"),
    path("admin/products/<int:pk>/", admin_views.AdminProductDetailView.as_view(), name="admin-product-detail"),
    path("admin/products/<int:pk>/media/", admin_views.AdminProductMediaAddView.as_view(), name="admin-product-media-add"),
    path(
        "admin/products/<int:pk>/media/<int:media_id>/",
        admin_views.AdminProductMediaDeleteView.as_view(),
        name="admin-product-media-delete",
    ),
    path("admin/categories/", admin_views.AdminCategoryListCreateView.as_view(), name="admin-categories"),
    path("admin/categories/<int:pk>/", admin_views.AdminCategoryDetailView.as_view(), name="admin-category-detail"),
    path("admin/collections/", admin_views.AdminCollectionListCreateView.as_view(), name="admin-collections"),
    path("admin/collections/<int:pk>/", admin_views.AdminCollectionDetailView.as_view(), name="admin-collection-detail"),
    path("admin/banners/", admin_views.AdminBannerListCreateView.as_view(), name="admin-banners"),
    path("admin/banners/<int:pk>/", admin_views.AdminBannerDetailView.as_view(), name="admin-banner-detail"),
    path("admin/inquiries/", admin_views.AdminInquiryListView.as_view(), name="admin-inquiries"),
    path("admin/inquiries/export/", admin_views.AdminInquiryExportCSVView.as_view(), name="admin-inquiries-export"),
    path("admin/inquiries/<int:pk>/", admin_views.AdminInquiryDetailView.as_view(), name="admin-inquiry-detail"),
    path("admin/appointments/", admin_views.AdminAppointmentListView.as_view(), name="admin-appointments"),
    path("admin/appointments/<int:pk>/", admin_views.AdminAppointmentDetailView.as_view(), name="admin-appointment-detail"),
    path("admin/orders/", admin_views.AdminOrderListView.as_view(), name="admin-orders"),
    path("admin/orders/<int:pk>/", admin_views.AdminOrderDetailView.as_view(), name="admin-order-detail"),
    path("admin/stores/", admin_views.AdminBoutiqueListCreateView.as_view(), name="admin-stores"),
    path("admin/stores/<int:pk>/", admin_views.AdminBoutiqueDetailView.as_view(), name="admin-store-detail"),
    path("admin/newsletter/", admin_views.AdminNewsletterListView.as_view(), name="admin-newsletter"),
]
