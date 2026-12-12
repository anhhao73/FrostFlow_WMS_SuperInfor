import os
import unittest
from unittest.mock import patch

from starlette.testclient import TestClient

import app as web
from models import FrostFlowStore


class AuditActorTraceTest(unittest.TestCase):
    @patch.dict(os.environ, {
        "FROSTFLOW_DEMO_PASSWORD": "qa-actor-trace-only",
        "FROSTFLOW_PUBLIC_DEMO_LOGIN": "1",
    })
    def test_trace_by_actor_id_keeps_original_record_and_role_scope(self):
        store = FrostFlowStore()
        lot = store.asns["ASN03"].lot_code
        source = next(row for row in store.audit_logs if row.target_id == lot and row.user_id == "U04")
        with patch("app.store", store), TestClient(web.app) as client:
            def login(name):
                result = client.post("/api/demo-login", json={"username": name})
                self.assertEqual(result.status_code, 200)
                return {"Authorization": "Bearer " + result.json()["token"]}

            manager = login("quanly")
            putaway = login("cathang")
            before = list(store.audit_logs)
            stock = sum(row.weight_kg for row in store.lots.values())

            def query(actor):
                r = client.get("/api/audit/trace", params={"q": lot.lower(), "user": actor},
                               headers=manager)
                self.assertEqual(r.status_code, 200)
                return r.json()["logs"]

            result = query(" u04 ")
            self.assertEqual(len(result), 1)
            row = result[0]
            self.assertEqual((row["id"], row["user_id"], row["username"], row["timestamp"]),
                             (source.id, "U04", "qc", source.timestamp))
            self.assertEqual(query("qc"), result)
            self.assertEqual(query("U03"), [])
            self.assertEqual(query("U040"), [])
            result = client.get("/api/audit/trace", params={"q": lot, "user": "U04"}, headers=putaway)
            self.assertEqual(result.status_code, 403)
            self.assertEqual(store.audit_logs, before)
            self.assertEqual(sum(row.weight_kg for row in store.lots.values()), stock)
