"""
AgroMitraX Market Sync Pipeline Service
Coordinates the centralized MSAMB daily scraper, validation & normalization engines,
and updates the master database with 3-layer market intelligence.
"""

import time
import logging
from datetime import datetime
from typing import Dict, Any
from sqlalchemy.orm import Session
import models
from services.market_normalizer import (
    COMMODITY_MASTER_CATALOG,
    resolve_commodity,
    quintal_to_kg,
    validate_price_record,
    calculate_price_trend
)
from services.msamb_scraper import fetch_msamb_daily_prices

logger = logging.getLogger("agromitra.sync")


def init_commodity_master(db: Session):
    """Ensures all standard commodities exist in the commodities table."""
    for item in COMMODITY_MASTER_CATALOG:
        existing = db.query(models.Commodity).filter(models.Commodity.id == item["id"]).first()
        if not existing:
            cmd = models.Commodity(
                id=item["id"],
                name=item["name"],
                marathi_name=item["marathi_name"],
                hindi_name=item["hindi_name"],
                category=item["category"],
                standard_unit=item["standard_unit"],
                icon_slug=item["name"].lower()
            )
            db.add(cmd)
    db.commit()


def run_market_sync(db: Session) -> Dict[str, Any]:
    """
    Executes the full MSAMB ingestion, validation, and snapshot refresh pipeline.
    """
    start_time = time.time()
    init_commodity_master(db)

    records = fetch_msamb_daily_prices()
    parsed_count = len(records)
    upserted_count = 0
    rejected_count = 0
    today_str = datetime.now().strftime("%Y-%m-%d")

    for rec in records:
        crop_rec = resolve_commodity(rec["crop_name"])
        resolved_crop_name = crop_rec["name"] if crop_rec else rec["crop_name"]

        # Validate prices
        min_q = rec["min_price_quintal"]
        max_q = rec["max_price_quintal"]
        modal_q = rec["modal_price_quintal"]
        is_valid, reason = validate_price_record(min_q, max_q, modal_q, crop_rec)
        if not is_valid:
            rejected_count += 1
            continue

        # Match or fuzzy find Market
        mandi_name = rec["mandi_name"]
        market = db.query(models.Market).filter(models.Market.name.ilike(f"%{mandi_name[:12]}%")).first()
        if not market:
            # Fallback to Pune or first available market
            market = db.query(models.Market).filter(models.Market.district == rec.get("district", "Pune")).first()
        
        if not market:
            continue

        modal_kg = quintal_to_kg(modal_q)
        min_kg = quintal_to_kg(min_q)
        max_kg = quintal_to_kg(max_q)
        arrivals_q = rec.get("arrivals_quintal", 1000.0)

        # 1. Log immutable observation
        observation = models.MarketPriceObservation(
            market_id=market.id,
            commodity_id=crop_rec["id"] if crop_rec else None,
            crop_name=resolved_crop_name,
            variety=rec.get("variety", "Standard"),
            grade=rec.get("grade", "FAQ"),
            arrival_date=today_str,
            min_price_quintal=min_q,
            max_price_quintal=max_q,
            modal_price_quintal=modal_q,
            modal_price_kg=modal_kg,
            min_price_kg=min_kg,
            max_price_kg=max_kg,
            arrivals_quintal=arrivals_q,
            arrivals_tonnes=round(arrivals_q / 10.0, 1),
            source_type="OFFICIAL_MSAMB",
            reporter_count=1,
            confidence_score=0.96,
            source_reported_at=rec.get("source_reported_at", "Today, 10:15 AM"),
            freshness_tag="OFFICIAL_TODAY"
        )
        db.add(observation)

        # 2. Update active snapshot in MarketPrice
        active = db.query(models.MarketPrice).filter(
            models.MarketPrice.market_id == market.id,
            models.MarketPrice.crop_name.ilike(f"%{resolved_crop_name}%")
        ).first()

        prev_modal = active.modal_price if active else modal_kg
        trend_code, trend_text, _ = calculate_price_trend(prev_modal, modal_kg)

        if not active:
            active = models.MarketPrice(
                market_id=market.id,
                commodity_id=crop_rec["id"] if crop_rec else None,
                mandi_name=market.name,
                district=market.district,
                state="Maharashtra",
                crop_name=resolved_crop_name,
                variety=rec.get("variety", "Standard"),
                grade=rec.get("grade", "FAQ"),
                min_price=min_kg,
                max_price=max_kg,
                modal_price=modal_kg,
                min_price_quintal=min_q,
                max_price_quintal=max_q,
                modal_price_quintal=modal_q,
                min_price_kg=min_kg,
                max_price_kg=max_kg,
                modal_price_kg=modal_kg,
                unit="kg",
                arrivals_quintal=arrivals_q,
                arrivals_tonnes=round(arrivals_q / 10.0, 1),
                arrivals_status="HIGH" if arrivals_q > 2500 else ("MEDIUM" if arrivals_q > 800 else "LOW"),
                price_trend=trend_code,
                market_trend=trend_text,
                recommendation_insight="High demand in urban APMCs" if modal_kg > 30 else "Moderate trading volume",
                source_type="OFFICIAL_MSAMB",
                data_source="MSAMB Centralized Daily System",
                source_reported_at=rec.get("source_reported_at", "Today, 10:15 AM"),
                freshness_tag="OFFICIAL_TODAY",
                last_updated_time="Today, 10:42 AM",
                date=today_str
            )
            db.add(active)
        else:
            active.min_price = min_kg
            active.max_price = max_kg
            active.modal_price = modal_kg
            active.min_price_quintal = min_q
            active.max_price_quintal = max_q
            active.modal_price_quintal = modal_q
            active.min_price_kg = min_kg
            active.max_price_kg = max_kg
            active.modal_price_kg = modal_kg
            active.arrivals_quintal = arrivals_q
            active.arrivals_tonnes = round(arrivals_q / 10.0, 1)
            active.price_trend = trend_code
            active.market_trend = trend_text
            active.source_reported_at = rec.get("source_reported_at", active.source_reported_at)
            active.source_type = "OFFICIAL_MSAMB"
            active.freshness_tag = "OFFICIAL_TODAY"
            active.last_updated_time = datetime.now().strftime("Today, %I:%M %p")
            active.date = today_str

        upserted_count += 1

    # 3. Write sync log
    duration = round(time.time() - start_time, 2)
    sync_log = models.MarketSyncLog(
        source_name="MSAMB_CENTRAL",
        status="SUCCESS" if upserted_count > 0 else "PARTIAL",
        records_parsed=parsed_count,
        records_upserted=upserted_count,
        validation_rejected=rejected_count,
        duration_seconds=duration
    )
    db.add(sync_log)
    db.commit()

    return {
        "status": "SUCCESS",
        "source": "MSAMB Centralized Daily Feed",
        "records_parsed": parsed_count,
        "records_upserted": upserted_count,
        "validation_rejected": rejected_count,
        "duration_seconds": duration,
        "sync_time": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }
