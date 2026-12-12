import app
from models import InventoryLot, warehouse_now
from datetime import timedelta
s=app.store
bs=[b for b in s.bins.values() if b.zone_id=="C"]
for b in bs:
    b.max_weight_kg=b.max_volume_m3=0
for b in bs[:3]:
    b.max_weight_kg=100
    b.max_volume_m3=10
for k,l in list(s.lots.items()):
    if l.bin_id in {b.id for b in bs}:
        del s.lots[k]
for i,b in enumerate(bs[:3]):
    b.status="normal"
    key=f"QAC{i}"
    s.lots[key]=InventoryLot(key,key,"SKU-TAO-08",b.id,80,1,1,warehouse_now().date().isoformat(),(warehouse_now().date()+timedelta(days=30)).isoformat(),"QA exception fixture")
assert s.get_zone_fill_pct("C")==80
app=app.app
