"""Shared validation for user-supplied image uploads."""

from io import BytesIO

from PIL import Image, UnidentifiedImageError


ALLOWED_IMAGE_TYPES = {
    "image/jpeg": "JPEG",
    "image/png": "PNG",
    "image/webp": "WEBP",
}
MAX_IMAGE_BYTES = 10 * 1024 * 1024
MAX_IMAGE_PIXELS = 25_000_000


def validate_image_bytes(contents: bytes, content_type: str | None) -> None:
    """Reject oversized, unsupported, spoofed, or malformed image uploads."""
    if content_type not in ALLOWED_IMAGE_TYPES:
        raise ValueError("Only JPEG, PNG, and WebP images are allowed")

    if not contents:
        raise ValueError("The uploaded image is empty")

    if len(contents) > MAX_IMAGE_BYTES:
        raise ValueError("Image exceeds the 10 MB limit")

    try:
        with Image.open(BytesIO(contents)) as image:
            if image.format != ALLOWED_IMAGE_TYPES[content_type]:
                raise ValueError("Image content does not match its declared file type")
            if image.width * image.height > MAX_IMAGE_PIXELS:
                raise ValueError("Image dimensions are too large")
            image.verify()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
        raise ValueError("The uploaded file is not a valid supported image") from exc
