import os
import unittest
from unittest.mock import patch

from starlette.testclient import TestClient

import app as web
from models import FrostFlowStore

class DemoSigninTest(unittest.TestCase):
    def test_manual_and_public_demo_are_separate(self):
        configured = "private-isolated-QA"
        with patch.dict(os.environ, {"FROSTFLOW_DEMO_PASSWORD": configured, "FROSTFLOW_PUBLIC_DEMO_LOGIN": "1"}):
            seeded = FrostFlowStore()
            with patch("app.store", seeded), TestClient(web.app) as client:
                old = client.post("/api/login", json={"username": "admin", "password": "123456"})
                self.assertEqual(old.status_code, 401)
                for account in client.get("/api/demo-accounts").json()["accounts"]:
                    manual = client.post("/api/login", json={"username": account["username"], "password": configured})
                    self.assertEqual(manual.status_code, 200)
                    quick = client.post("/api/demo-login", json={"username": account["username"]})
                    self.assertEqual(quick.status_code, 200)
                    self.assertEqual(quick.json()["user"]["role"], account["role"])
                    self.assertNotIn(configured, quick.text)
                created = seeded.admin_manage_user(seeded.users["U01"], {"role":"manager","username":"new_qa","full_name":"Local QA","password":"local-qa-pass"})
                self.assertTrue(created["id"])
                self.assertEqual(client.post("/api/demo-login", json={"username":"new_qa"}).status_code, 401)
                seeded.admin_manage_user(seeded.users["U01"], {"action":"lock","user_id":"U02"})
                self.assertEqual(client.post("/api/demo-login", json={"username":"quanly"}).status_code, 403)
                with patch.dict(os.environ, {"FROSTFLOW_PUBLIC_DEMO_LOGIN":"0"}):
                    self.assertFalse(client.get("/api/demo-accounts").json()["one_click_enabled"])
                    self.assertEqual(client.post("/api/demo-login", json={"username":"admin"}).status_code, 403)
                    self.assertEqual(client.post("/api/login", json={"username":"admin","password":configured}).status_code, 200)
