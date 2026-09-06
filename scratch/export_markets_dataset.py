import sqlite3
import json
import os

db_path = r"c:\Users\solan\OneDrive\Desktop\AgroMitraX\agromitra.db"
conn = sqlite3.connect(db_path)
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

# Query markets
cursor.execute("SELECT * FROM markets WHERE is_active = 1 ORDER BY district ASC, id ASC")
markets_rows = cursor.fetchall()

result = []
for m in markets_rows:
    cursor.execute("SELECT * FROM market_prices WHERE market_id = ?", (m["id"],))
    prices_rows = cursor.fetchall()
    
    commodities = []
    for p in prices_rows:
        modal_k = p["modal_price_kg"] if p["modal_price_kg"] and p["modal_price_kg"] > 0 else p["modal_price"]
        modal_q = p["modal_price_quintal"] if p["modal_price_quintal"] and p["modal_price_quintal"] > 0 else (modal_k * 100.0)
        min_k = p["min_price_kg"] if p["min_price_kg"] and p["min_price_kg"] > 0 else p["min_price"]
        min_q = p["min_price_quintal"] if p["min_price_quintal"] and p["min_price_quintal"] > 0 else (min_k * 100.0)
        max_k = p["max_price_kg"] if p["max_price_kg"] and p["max_price_kg"] > 0 else p["max_price"]
        max_q = p["max_price_quintal"] if p["max_price_quintal"] and p["max_price_quintal"] > 0 else (max_k * 100.0)

        ground_obs = None
        if p["ground_observation_price_quintal"] and p["ground_observation_price_quintal"] > 0:
            ground_obs = {
                "price_quintal": p["ground_observation_price_quintal"],
                "price_kg": p["ground_observation_price_kg"] or round(p["ground_observation_price_quintal"] / 100.0, 2),
                "observed_time": p["ground_observation_time"] or "Today, 11:30 AM",
                "reporter_count": p["ground_reporter_count"] or 1,
                "confidence_score": round(p["ground_confidence"] or 0.88, 2)
            }

        commodities.append({
            "crop_name": p["crop_name"],
            "variety": p["variety"],
            "grade": p["grade"] if "grade" in p.keys() and p["grade"] else "FAQ",
            "modal_price": modal_k,
            "min_price": min_k,
            "max_price": max_k,
            "modal_price_kg": modal_k,
            "min_price_kg": min_k,
            "max_price_kg": max_k,
            "modal_price_quintal": modal_q,
            "min_price_quintal": min_q,
            "max_price_quintal": max_q,
            "unit": "kg",
            "arrivals_quintal": p["arrivals_quintal"],
            "arrivals_tonnes": p["arrivals_tonnes"] if "arrivals_tonnes" in p.keys() and p["arrivals_tonnes"] else round(p["arrivals_quintal"] / 10.0, 1),
            "arrivals_status": p["arrivals_status"],
            "price_trend": p["price_trend"],
            "market_trend": p["market_trend"] if "market_trend" in p.keys() and p["market_trend"] else "Stable ⚖️",
            "demand_status": p["demand_status"],
            "recommendation_insight": p["recommendation_insight"] if "recommendation_insight" in p.keys() and p["recommendation_insight"] else "Moderate trading liquidity",
            "net_profit_advantage_text": p["net_profit_advantage_text"] if "net_profit_advantage_text" in p.keys() and p["net_profit_advantage_text"] else "Benchmark rate",
            "official_source": p["data_source"] if "data_source" in p.keys() and p["data_source"] else "MSAMB Centralized Daily System",
            "source_type": p["source_type"] if "source_type" in p.keys() and p["source_type"] else "OFFICIAL_MSAMB",
            "source_reported_at": p["source_reported_at"] if "source_reported_at" in p.keys() and p["source_reported_at"] else "Today, 10:15 AM",
            "freshness_tag": p["freshness_tag"] if "freshness_tag" in p.keys() and p["freshness_tag"] else "OFFICIAL_TODAY",
            "last_updated_time": p["last_updated_time"],
            "ground_observation": ground_obs
        })

    result.append({
        "id": m["id"],
        "code": m["code"],
        "agmarknet_market_code": m["agmarknet_market_code"] if "agmarknet_market_code" in m.keys() and m["agmarknet_market_code"] else m["code"],
        "name": m["name"],
        "district": m["district"],
        "taluka": m["taluka"],
        "address": m["address"],
        "contact_phone": m["contact_phone"],
        "market_type": m["market_type"],
        "latitude": m["latitude"],
        "longitude": m["longitude"],
        "operating_hours": m["operating_hours"],
        "is_active": True,
        "prices_count": len(commodities),
        "commodities": commodities
    })

conn.close()

# Write to backend/maharashtra_markets_master.json
json_path = r"c:\Users\solan\OneDrive\Desktop\AgroMitraX\backend\maharashtra_markets_master.json"
with open(json_path, "w", encoding="utf-8") as f:
    json.dump(result, f, indent=2, ensure_ascii=False)
print(f"Written {len(result)} markets to {json_path}")

# Write to frontend/src/services/marketsData.js
js_path = r"c:\Users\solan\OneDrive\Desktop\AgroMitraX\frontend\src\services\marketsData.js"
with open(js_path, "w", encoding="utf-8") as f:
    f.write("// AgroMitraX - Master Maharashtra APMC Markets Dataset (Centralized MSAMB Ingestion & 3-Layer Intelligence)\n")
    f.write("export const MAHARASHTRA_MARKETS_MASTER = ")
    json.dump(result, f, indent=2, ensure_ascii=False)
    f.write(";\n")
print(f"Written frontend dataset to {js_path}")
