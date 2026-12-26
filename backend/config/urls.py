from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def handler404(request, exception=None):
    return JsonResponse(
        {"error": "The requested resource was not found.", "code": "not_found"},
        status=404,
    )


def handler500(request):
    return JsonResponse(
        {"error": "An unexpected server error occurred.", "code": "server_error"},
        status=500,
    )


admin.site.site_header = "Your Name Jewellery — Admin Console"
admin.site.site_title = "Your Name Admin"
admin.site.index_title = "Store Management"

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/", include("store.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
