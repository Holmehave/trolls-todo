"""Regression coverage for platform-specific PWA icons and cache-busting URLs."""
import json
import struct
import unittest
from urllib.parse import parse_qs, urlsplit

import app


class PwaIconTests(unittest.TestCase):
    def assert_png(self, filename, size, color_type):
        data = (app.PWA_DIR / filename).read_bytes()
        self.assertEqual(data[:8], b"\x89PNG\r\n\x1a\n")
        self.assertEqual(data[12:16], b"IHDR")
        width, height, depth, kind = struct.unpack(">IIBB", data[16:26])
        self.assertEqual((width, height), (size, size))
        self.assertEqual((depth, kind), (8, color_type))

    def test_manifest_has_distinct_regular_and_maskable_icons(self):
        manifest = json.loads((app.PWA_DIR / "manifest.webmanifest").read_text())
        self.assertEqual((manifest["id"], manifest["start_url"], manifest["scope"]),
                         ("/", "/", "/"))
        expected = {(192, "any"), (256, "any"), (512, "any"), (512, "maskable")}
        self.assertEqual(len(manifest["icons"]), len(expected))
        actual = set()
        for icon in manifest["icons"]:
            size = int(icon["sizes"].split("x")[0])
            self.assertEqual(icon["sizes"], f"{size}x{size}")
            purpose = icon["purpose"]
            actual.add((size, purpose))
            url = urlsplit(icon["src"])
            self.assertEqual(parse_qs(url.query), {"v": [app.APP_VERSION]})
            filename, kind = app.PWA_ASSETS[url.path]
            self.assertEqual(icon["type"], kind)
            self.assertEqual(kind, "image/png")
            self.assert_png(filename, size, 2 if purpose == "maskable" else 6)
        self.assertEqual(actual, expected)

    def test_home_assistant_brand_matches_pwa_artwork(self):
        brand = app.PWA_DIR.parent / "custom_components" / "familieopgaver" / "brand"
        for filename, size in (("icon.png", 256), ("icon@2x.png", 512)):
            data = (brand / filename).read_bytes()
            self.assertEqual(struct.unpack(">IIBB", data[16:26]), (size, size, 8, 6))
            self.assertEqual(data, (app.PWA_DIR / f"icon-{size}.png").read_bytes())

    def test_apple_touch_icon_is_registered(self):
        filename, kind = app.PWA_ASSETS["/pwa/icon-180.png"]
        self.assertEqual(kind, "image/png")
        self.assert_png(filename, 180, 6)


if __name__ == "__main__":
    unittest.main()
