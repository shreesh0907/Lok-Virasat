import io
import unittest

from PIL import Image

from utils.image_uploads import validate_image_bytes


def make_png() -> bytes:
    buffer = io.BytesIO()
    Image.new("RGB", (2, 2), color="white").save(buffer, format="PNG")
    return buffer.getvalue()


class ImageUploadValidationTests(unittest.TestCase):
    def test_accepts_valid_png(self):
        validate_image_bytes(make_png(), "image/png")

    def test_rejects_unsupported_mime_type(self):
        with self.assertRaisesRegex(ValueError, "Only JPEG"):
            validate_image_bytes(make_png(), "image/gif")

    def test_rejects_mime_type_spoofing(self):
        with self.assertRaisesRegex(ValueError, "does not match"):
            validate_image_bytes(make_png(), "image/jpeg")

    def test_rejects_empty_file(self):
        with self.assertRaisesRegex(ValueError, "empty"):
            validate_image_bytes(b"", "image/png")

    def test_rejects_invalid_image_bytes(self):
        with self.assertRaisesRegex(ValueError, "not a valid"):
            validate_image_bytes(b"not an image", "image/png")


if __name__ == "__main__":
    unittest.main()
