import urllib.request
import json
import sys

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

base = "http://127.0.0.1:8000/api/market"

# 1. Test commodities
req = urllib.request.urlopen(f"{base}/commodities")
comms = json.loads(req.read().decode())
print(f"Commodities count: {len(comms)}, e.g. {comms[0]['name']} ({comms[0]['marathi_name']})")

# 2. Test directory with unit=quintal
req = urllib.request.urlopen(f"{base}/directory?district=Pune&unit=quintal")
pune_markets = json.loads(req.read().decode())
print(f"Pune markets count: {len(pune_markets)}")
p1 = pune_markets[0]["commodities"][0]
print(f"Sample price in quintal: {p1['crop_name']} Modal: ₹{p1['modal_price']}/{p1['unit']} (₹{p1['modal_price_kg']}/kg)")
print(f"  Official source: {p1['official_source']} Reported: {p1['source_reported_at']}")
if p1.get('ground_observation'):
    print(f"  Ground obs: ₹{p1['ground_observation']['price_quintal']}/qtl (Reporters: {p1['ground_observation']['reporter_count']})")

# 3. Test details
req = urllib.request.urlopen(f"{base}/details/{pune_markets[0]['id']}?unit=kg")
det = json.loads(req.read().decode())
print(f"Market Details: {det['name']}, Commodities traded: {len(det['commodities'])}")

# 4. Test nearby comparison
req = urllib.request.urlopen(f"{base}/nearby-comparison?crop=Onion&current_market_id={pune_markets[0]['id']}&quantity_kg=2000")
comp = json.loads(req.read().decode())
print(f"Nearby comparison count: {len(comp['comparison'])}, Best: {comp['comparison'][0]['market_name']} Net: ₹{comp['comparison'][0]['net_revenue']}")

# 5. Test ground observation submission
obs_payload = json.dumps({
    "market_id": pune_markets[0]["id"],
    "crop_name": "Tomato",
    "reported_price": 2900.0,
    "unit": "quintal",
    "variety": "Vaibhav Red"
}).encode("utf-8")

post_req = urllib.request.Request(
    f"{base}/observe",
    data=obs_payload,
    headers={"Content-Type": "application/json"}
)
res = urllib.request.urlopen(post_req)
obs_res = json.loads(res.read().decode())
print(f"Observe POST result: {obs_res['success']} - {obs_res['message']}")

print("\nALL API ENDPOINTS TESTED SUCCESSFULLY!")
