import unittest

from starlette.testclient import TestClient

from app import app


class DeviceRoutingTest(unittest.TestCase):
    def test_shared_link_uses_device_hints_but_explicit_links_do_not_redirect(self):
        with TestClient(app, follow_redirects=False) as client:
            for headers in (
                {"User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)"},
                {"User-Agent": "Mozilla/5.0 (Linux; Android 14; Tablet)", "Sec-CH-UA-Mobile": "?0"},
                {"User-Agent": "Chromium", "Sec-CH-UA-Mobile": "?1"},
            ):
                with self.subTest(headers=headers):
                    landing = client.get("/?view=sample%20order", headers=headers)
                    self.assertEqual(landing.status_code, 302)
                    self.assertEqual(landing.headers["location"], "/mobile?view=sample%20order")
                    self.assertEqual(landing.headers["cache-control"], "no-store")
                    self.assertIn("User-Agent", landing.headers["vary"])
                    self.assertIn("Sec-CH-UA-Mobile", landing.headers["vary"])
                    for path, mode in (("/desktop", "desktop"), ("/mobile", "mobile")):
                        explicit = client.get(path, headers=headers)
                        self.assertEqual(explicit.status_code, 200)
                        self.assertIn(f'data-layout="{mode}"', explicit.text)

            landing = client.get("/", headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "Sec-CH-UA-Mobile": "?0"})
            self.assertEqual(landing.status_code, 200)
            self.assertIn('data-layout="desktop"', landing.text)
            self.assertIn('href="/mobile"', landing.text)
