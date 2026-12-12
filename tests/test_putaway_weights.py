import os
import unittest
from datetime import timedelta
from unittest.mock import patch

from starlette.testclient import TestClient

import app as web
from models import FrostFlowStore, warehouse_now


class PutawayWeightsTest(unittest.TestCase):
    # The isolated store reads the fixture settings when it is constructed.
    @patch.dict(os.environ, {
        "FROSTFLOW_DEMO_PASSWORD": "qa-weights-demo",
        "FROSTFLOW_PUBLIC_DEMO_LOGIN": "1",
    })
    def test_validate_configuration_and_use_valid_weights_for_ranking(self):
        store = FrostFlowStore()
        roles = {u.role: u for u in store.users.values()}
        okay = dict(balance="0", door="100", level_weight="0", same_group="0")
        fields = ("balance", "door", "level_weight", "same_group")
        with patch("app.store", store), TestClient(web.app, raise_server_exceptions=False) as client:
            def login(name):
                result = client.post("/api/demo-login", json={"username": name})
                self.assertEqual(result.status_code, 200)
                return {"Authorization": "Bearer " + result.json()["token"]}
            manager, putaway = login("quanly"), login("cathang")
            before = dict(store.putaway_weights), len(store.audit_logs)
            for values, message in [
                ([101, -1, 0, 0], "số nguyên từ 0 đến 100"),
                ([40, 25, 20, ""], "số nguyên từ 0 đến 100"),
                ([40.5, 25, 20, 15], "số nguyên từ 0 đến 100"),
                ([True, 25, 20, 54], "số nguyên từ 0 đến 100"),
                ([40, 25, 20, 14], "phải bằng 100%"),
            ]:
                with self.subTest(values=values):
                    res = client.post("/api/mis/weights", json=dict(zip(fields, values)), headers=manager)
                    self.assertEqual(res.status_code, 400, res.text)
                    self.assertIn(message, res.json()["message"])
                    self.assertEqual((store.putaway_weights, len(store.audit_logs)), before)
            self.assertEqual(client.post("/api/mis/weights", json=okay, headers=putaway).status_code, 403)
            self.assertEqual((store.putaway_weights, len(store.audit_logs)), before)

            asn = store.create_asn(roles["receiver"], {
                "supplier": "QA local", "sku_code": "SKU-TAO-08", "expected_weight_kg": 10,
                "expected_pallets": 1, "pallet_volume_m3": .2, "expiry_date": (warehouse_now().date()+timedelta(days=1)).isoformat(),
            })
            store.match_asn_receiving(roles["receiver"], asn["id"], 10, "SKU-TAO-08")
            store.perform_qc(roles["qc"], asn["id"], 10, True)
            original = store.suggest_and_reserve_putaway(roles["putaway"], asn["id"], reserve_top1=False)
            result = client.post("/api/mis/weights", json=okay, headers=manager)
            self.assertEqual(result.status_code, 200)
            self.assertEqual(result.json()["weights"], {k:int(v) for k,v in okay.items()})
            new = store.suggest_and_reserve_putaway(roles["putaway"], asn["id"], reserve_top1=False)
            self.assertEqual(new["status"], "ok")
            self.assertNotEqual(original["suggestions"], new["suggestions"])
            self.assertTrue(all(b["zone_id"] == "C" and b["total_score"] == b["breakdown"]["door"] for b in new["suggestions"]))
            self.assertFalse(store.reservations)
