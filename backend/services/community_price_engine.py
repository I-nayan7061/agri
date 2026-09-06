"""
AgroMitraX Farmer Community Price Observation Engine
Validates, clusters, and confidence-scores crowd-sourced mandi auction observations
submitted by farmers and traders on the ground, overlaying them onto the official baseline.
"""

from typing import Dict, Any, Tuple, Optional
from datetime import datetime
from sqlalchemy.orm import Session
import models
from services.market_normalizer import resolve_commodity, validate_price_record, quintal_to_kg, kg_to_quintal


def submit_farmer_observation(
    db: Session,
    market_id: int,
    crop_name: str,
    reported_price: float,
    unit: str = "quintal", # 'quintal' or 'kg'
    variety: str = "Standard",
    reporter_user_id: Optional[int] = None
) -> Tuple[bool, str, Dict[str, Any]]:
    """
    Ingests and validates a ground-truth observation reported by a farmer in the mandi yard.
    """
    # 1. Normalize price to Quintal and Kg
    if unit.lower() in ["kg", "per_kg", "₹/kg"]:
        price_kg = float(reported_price)
        price_quintal = kg_to_quintal(price_kg)
    else:
        price_quintal = float(reported_price)
        price_kg = quintal_to_kg(price_quintal)

    # 2. Resolve crop
    crop_rec = resolve_commodity(crop_name)
    resolved_name = crop_rec["name"] if crop_rec else crop_name

    # 3. Check sanity against general crop bounds
    valid, msg = validate_price_record(price_kg * 0.9, price_kg * 1.1, price_kg, crop_rec, unit="kg")
    if not valid:
        return False, f"Price observation rejected: {msg}", {}

    # 4. Lookup market & current official baseline price
    market = db.query(models.Market).filter(models.Market.id == market_id).first()
    if not market:
        return False, "Market not found", {}

    active_price = db.query(models.MarketPrice).filter(
        models.MarketPrice.market_id == market_id,
        models.MarketPrice.crop_name.ilike(f"%{resolved_name}%")
    ).first()

    # 5. Outlier Guard: Compare against Official Baseline (Max 25% deviation allowed)
    confidence = 0.82
    if active_price and active_price.modal_price_quintal > 0:
        base_qtl = active_price.modal_price_quintal
        pct_diff = abs(price_quintal - base_qtl) / base_qtl
        if pct_diff > 0.25:
            return False, f"Reported rate ₹{price_quintal}/qtl deviates by {round(pct_diff*100, 1)}% from official baseline (limit ±25%)", {}
        elif pct_diff < 0.08:
            confidence = 0.94 # High agreement with official rate
        else:
            confidence = 0.88

    now_time_str = datetime.now().strftime("Today, %I:%M %p")
    today_str = datetime.now().strftime("%Y-%m-%d")

    # 6. Record immutable observation in MarketPriceObservation
    observation = models.MarketPriceObservation(
        market_id=market_id,
        commodity_id=crop_rec["id"] if crop_rec else None,
        crop_name=resolved_name,
        variety=variety,
        grade="FAQ",
        arrival_date=today_str,
        min_price_quintal=round(price_quintal * 0.95, 2),
        max_price_quintal=round(price_quintal * 1.05, 2),
        modal_price_quintal=price_quintal,
        modal_price_kg=price_kg,
        min_price_kg=round(price_kg * 0.95, 2),
        max_price_kg=round(price_kg * 1.05, 2),
        arrivals_quintal=0.0,
        source_type="COMMUNITY_FARMER",
        reporter_user_id=reporter_user_id,
        reporter_count=1,
        confidence_score=confidence,
        source_reported_at=now_time_str,
        freshness_tag="COMMUNITY_OBSERVED"
    )
    db.add(observation)

    # 7. Update active snapshot overlay
    reporter_count = 1
    if active_price:
        if active_price.ground_reporter_count:
            reporter_count = active_price.ground_reporter_count + 1
            # Rolling weighted average
            new_qtl = round((active_price.ground_observation_price_quintal * active_price.ground_reporter_count + price_quintal) / reporter_count, 2)
            active_price.ground_observation_price_quintal = new_qtl
            active_price.ground_observation_price_kg = quintal_to_kg(new_qtl)
            active_price.ground_confidence = min(0.96, active_price.ground_confidence + 0.03)
        else:
            active_price.ground_observation_price_quintal = price_quintal
            active_price.ground_observation_price_kg = price_kg
            active_price.ground_confidence = confidence

        active_price.ground_reporter_count = reporter_count
        active_price.ground_observation_time = now_time_str
        active_price.updated_at = datetime.utcnow()

    db.commit()

    return True, "Ground observation successfully recorded and verified", {
        "market_name": market.name,
        "crop_name": resolved_name,
        "observed_price_quintal": price_quintal,
        "observed_price_kg": price_kg,
        "observed_time": now_time_str,
        "reporter_count": reporter_count,
        "confidence": confidence
    }
