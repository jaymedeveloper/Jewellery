"""
Unified media upload & optimization service.
Uploads photos and videos directly to Cloudinary when credentials are configured,
and falls back cleanly to local disk storage (`MEDIA_ROOT`) in development.
"""
import logging
import os
import uuid
from pathlib import Path

from django.conf import settings
from django.core.files.storage import default_storage

logger = logging.getLogger("store")

ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/avif",
    "image/gif",
}
ALLOWED_VIDEO_TYPES = {
    "video/mp4",
    "video/webm",
    "video/quicktime",
    "video/mov",
}
MAX_IMAGE_BYTES = 15 * 1024 * 1024  # 15 MB
MAX_VIDEO_BYTES = 50 * 1024 * 1024  # 50 MB


class MediaUploadError(Exception):
    pass


def detect_media_kind(uploaded_file) -> str:
    content_type = (getattr(uploaded_file, "content_type", "") or "").lower()
    ext = Path(uploaded_file.name).suffix.lower()

    if content_type in ALLOWED_VIDEO_TYPES or ext in {".mp4", ".webm", ".mov"}:
        if uploaded_file.size > MAX_VIDEO_BYTES:
            raise MediaUploadError("Video size must be 50 MB or smaller.")
        return "video"

    if content_type in ALLOWED_IMAGE_TYPES or ext in {".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"}:
        if uploaded_file.size > MAX_IMAGE_BYTES:
            raise MediaUploadError("Image size must be 15 MB or smaller.")
        return "image"

    raise MediaUploadError(
        "Unsupported file type. Upload JPG, PNG, WebP, AVIF, MP4, WebM, or MOV."
    )


def upload_media(uploaded_file, subfolder: str = "products", request=None) -> dict:
    """
    Upload an image or video and return:
    { "url": str, "public_id": str, "media_type": "image" | "video", "provider": "cloudinary" | "local" }
    """
    media_type = detect_media_kind(uploaded_file)

    if settings.USE_CLOUDINARY:
        try:
            import cloudinary.uploader

            folder = f"{settings.CLOUDINARY_FOLDER}/{subfolder}".strip("/")
            upload_kwargs = {
                "folder": folder,
                "resource_type": media_type,
                "use_filename": False,
                "unique_filename": True,
                "overwrite": False,
            }
            if media_type == "image":
                upload_kwargs["transformation"] = [
                    {"quality": "auto", "fetch_format": "auto"}
                ]
            result = cloudinary.uploader.upload(uploaded_file, **upload_kwargs)
            return {
                "url": result.get("secure_url") or result.get("url"),
                "public_id": result.get("public_id", ""),
                "media_type": media_type,
                "provider": "cloudinary",
            }
        except Exception as exc:
            logger.exception("Cloudinary upload failed: %s", exc)
            raise MediaUploadError(f"Cloud media upload failed: {exc}") from exc

    # Local fallback
    ext = Path(uploaded_file.name).suffix.lower() or (".mp4" if media_type == "video" else ".png")
    filename = f"{subfolder}/{uuid.uuid4().hex}{ext}"
    saved_path = default_storage.save(filename, uploaded_file)
    rel_url = f"{settings.MEDIA_URL}{saved_path}".replace("//", "/")
    full_url = request.build_absolute_uri(rel_url) if request else rel_url
    return {
        "url": full_url,
        "public_id": saved_path,
        "media_type": media_type,
        "provider": "local",
    }


def delete_media(public_id: str, media_type: str = "image") -> None:
    if not public_id:
        return
    if settings.USE_CLOUDINARY and "/" in public_id and not os.path.exists(os.path.join(settings.MEDIA_ROOT, public_id)):
        try:
            import cloudinary.uploader

            cloudinary.uploader.destroy(public_id, resource_type=media_type)
        except Exception as exc:
            logger.warning("Failed to delete Cloudinary asset %s: %s", public_id, exc)
    else:
        try:
            if default_storage.exists(public_id):
                default_storage.delete(public_id)
        except Exception as exc:
            logger.warning("Failed to delete local asset %s: %s", public_id, exc)
