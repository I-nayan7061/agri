import urllib.request
import json
import sys

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

test_cases = [
    ("पुण्यात टोमॅटोचा भाव काय आहे?", "mr"),
    ("कांदा विकण्यासाठी सर्वोत्तम मार्केट कोणते?", "mr"),
    ("नासिक में प्याज का क्या भाव है?", "hi"),
    ("Where can I sell my onion for best profit?", "en"),
    ("What is today's onion price in Lasalgaon?", "en")
]

for q, l in test_cases:
    req = urllib.request.Request(
        'http://127.0.0.1:8000/api/voice/query',
        data=json.dumps({'query': q, 'language': l}).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))
    print(f"[{l.upper()}] Query: {q}")
    print(f"Spoken Response: {res['spoken_response']}")
    print(f"Market Card: {res['market_card']['name']} (₹{res['modal_price']}/kg - ₹{res['modal_price_quintal']}/qtl)\n")

print("ALL VOICE QUERIES TESTED SUCCESSFULLY!")
