import sys
import os

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

# Add backend directory to sys.path
backend_path = os.path.abspath(r"c:\Users\solan\OneDrive\Desktop\AgroMitraX\backend")
if backend_path not in sys.path:
    sys.path.insert(0, backend_path)

import models
from database import engine, SessionLocal
from services.market_normalizer import (
    COMMODITY_MASTER_CATALOG,
    resolve_commodity,
    quintal_to_kg,
    kg_to_quintal,
    validate_price_record,
    calculate_price_trend
)
from services.msamb_scraper import fetch_msamb_daily_prices
from services.market_sync_service import run_market_sync, init_commodity_master
from services.community_price_engine import submit_farmer_observation

print("1. Testing Table Creation...")
models.Base.metadata.create_all(bind=engine)
print("Tables created/updated successfully!")

db = SessionLocal()
try:
    print("\n2. Testing Normalizer Unit Conversion...")
    assert quintal_to_kg(3200) == 32.0, "quintal_to_kg failed"
    assert kg_to_quintal(32.0) == 3200.0, "kg_to_quintal failed"
    print("Unit conversions verified!")

    print("\n3. Testing Trilingual Fuzzy Commodity Resolver...")
    res_en = resolve_commodity("Tomato")
    res_mr = resolve_commodity("टोमॅटो")
    res_hi = resolve_commodity("टमाटर")
    res_kanda = resolve_commodity("कांदा")
    assert res_en["id"] == 1, "English Tomato resolution failed"
    assert res_mr["id"] == 1, "Marathi Tomato resolution failed"
    assert res_hi["id"] == 1, "Hindi Tomato resolution failed"
    assert res_kanda["id"] == 2, "Marathi Kanda resolution failed"
    print(f"Resolver verified: 'टोमॅटो' -> {res_mr['name']}, 'कांदा' -> {res_kanda['name']}")

    print("\n4. Testing Outlier Sanity Guard...")
    ok, _ = validate_price_record(2500.0, 3500.0, 3000.0, res_en, unit="quintal")
    assert ok is True, "Valid record rejected"
    bad1, msg1 = validate_price_record(3500.0, 2500.0, 3000.0, res_en, unit="quintal") # Min > Max
    assert bad1 is False, "Min > Max not caught"
    bad2, msg2 = validate_price_record(1000.0, 3000.0, 5000.0, res_en, unit="quintal") # Modal > Max
    assert bad2 is False, "Modal > Max not caught"
    bad3, msg3 = validate_price_record(1000.0, 5000.0, 3000.0, res_en, unit="kg") # Absurd per-kg
    assert bad3 is False, "Absurd price not caught"
    print(f"Sanity guards verified: Caught bad records properly ({msg1}; {msg2}; {msg3})")

    print("\n5. Testing MSAMB Scraper & Pipeline Sync...")
    sync_result = run_market_sync(db)
    print(f"MSAMB Sync completed: {sync_result}")
    assert sync_result["status"] == "SUCCESS", "Sync failed"
    assert sync_result["records_upserted"] > 0, "No records upserted"

    print("\n6. Testing Farmer Ground-Truth Observation Engine...")
    pune_market = db.query(models.Market).filter(models.Market.name.ilike("%Pune%")).first()
    assert pune_market is not None, "Pune market not found in DB"
    
    # Valid report: e.g. 3300/qtl for Onion
    obs_ok, obs_msg, obs_data = submit_farmer_observation(
        db=db,
        market_id=pune_market.id,
        crop_name="Onion",
        reported_price=3300.0,
        unit="quintal",
        variety="Garva Red"
    )
    print(f"Farmer observation result: {obs_ok} -> {obs_msg}")
    assert obs_ok is True, f"Valid farmer observation failed: {obs_msg}"
    print(f"Recorded Ground Data: {obs_data}")

    # Outlier report: e.g. 9900/qtl for Onion (deviates >25%)
    bad_obs_ok, bad_obs_msg, _ = submit_farmer_observation(
        db=db,
        market_id=pune_market.id,
        crop_name="Onion",
        reported_price=9900.0,
        unit="quintal"
    )
    assert bad_obs_ok is False, "Deviant observation was not rejected!"
    print(f"Deviant observation properly blocked: {bad_obs_msg}")

    print("\n ALL BACKEND TESTS PASSED SUCCESSFULLY!")

finally:
    db.close()
