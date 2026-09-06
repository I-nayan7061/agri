from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List
from database import get_db
import models
import ai_engine

router = APIRouter(prefix="/api/market", tags=["market"])

@router.get("/districts")
def get_maharashtra_districts(db: Session = Depends(get_db)):
    """
    Returns list of all active Maharashtra districts with total APMC markets count.
    """
    markets = db.query(models.Market).filter(models.Market.is_active == True).all()
    district_map = {}
    for m in markets:
        d = m.district
        if d not in district_map:
            district_map[d] = {
                "district": d,
                "total_markets": 0,
                "markets": []
            }
        district_map[d]["total_markets"] += 1
        district_map[d]["markets"].append({
            "id": m.id,
            "code": m.code,
            "name": m.name,
            "taluka": m.taluka,
            "market_type": m.market_type
        })
    return list(district_map.values())

@router.get("/directory")
def get_market_directory(
    district: Optional[str] = None,
    crop: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Comprehensive Maharashtra Market Directory with filters for district, crop, and search term.
    """
    query = db.query(models.Market).filter(models.Market.is_active == True)
    if district and district != "All":
        query = query.filter(models.Market.district.ilike(f"%{district}%"))
    if search:
        s = f"%{search}%"
        query = query.filter(
            (models.Market.name.ilike(s)) |
            (models.Market.district.ilike(s)) |
            (models.Market.taluka.ilike(s)) |
            (models.Market.address.ilike(s))
        )
    
    markets = query.all()
    results = []
    for m in markets:
        # Fetch prices for this market
        prices_query = db.query(models.MarketPrice).filter(models.MarketPrice.market_id == m.id)
        if crop and crop != "All":
            prices_query = prices_query.filter(models.MarketPrice.crop_name.ilike(f"%{crop}%"))
        prices = prices_query.all()

        results.append({
            "id": m.id,
            "code": m.code,
            "name": m.name,
            "district": m.district,
            "taluka": m.taluka,
            "address": m.address,
            "contact_phone": m.contact_phone,
            "market_type": m.market_type,
            "latitude": m.latitude,
            "longitude": m.longitude,
            "is_active": m.is_active,
            "prices_count": len(prices),
            "commodities": [
                {
                    "crop_name": p.crop_name,
                    "variety": p.variety,
                    "modal_price": p.modal_price,
                    "min_price": p.min_price,
                    "max_price": p.max_price,
                    "unit": p.unit,
                    "arrivals_quintal": p.arrivals_quintal,
                    "arrivals_status": p.arrivals_status,
                    "price_trend": p.price_trend,
                    "demand_status": p.demand_status,
                    "last_updated_time": p.last_updated_time
                } for p in prices
            ]
        })

    # If filtered by crop and no prices matched, exclude market if crop was specified
    if crop and crop != "All":
        results = [r for r in results if len(r["commodities"]) > 0]

    return results

@router.get("/details/{market_id}")
def get_market_details(market_id: int, db: Session = Depends(get_db)):
    """
    Returns single APMC Market details along with all traded commodities and prices.
    """
    m = db.query(models.Market).filter(models.Market.id == market_id).first()
    if not m:
        raise HTTPException(status_code=404, detail="Market not found")
    
    prices = db.query(models.MarketPrice).filter(models.MarketPrice.market_id == m.id).all()
    return {
        "id": m.id,
        "code": m.code,
        "name": m.name,
        "district": m.district,
        "taluka": m.taluka,
        "address": m.address,
        "contact_phone": m.contact_phone,
        "market_type": m.market_type,
        "latitude": m.latitude,
        "longitude": m.longitude,
        "operating_hours": m.operating_hours,
        "data_source": "Official MSAMB / Agmarknet Daily Feed",
        "last_updated": "Today, 10:42 AM",
        "commodities": [
            {
                "id": p.id,
                "crop_name": p.crop_name,
                "variety": p.variety,
                "modal_price": p.modal_price,
                "min_price": p.min_price,
                "max_price": p.max_price,
                "unit": p.unit,
                "arrivals_quintal": p.arrivals_quintal,
                "arrivals_status": p.arrivals_status,
                "price_trend": p.price_trend,
                "demand_status": p.demand_status,
                "last_updated_time": p.last_updated_time,
                "date": p.date
            } for p in prices
        ]
    }

@router.get("/history/{market_id}")
def get_market_crop_history(
    market_id: int,
    crop: str = Query(default="Tomato"),
    days: int = Query(default=30),
    db: Session = Depends(get_db)
):
    """
    Returns 7-day or 30-day historical prices for SVG / chart display.
    """
    history = db.query(models.MarketPriceHistory).filter(
        models.MarketPriceHistory.market_id == market_id,
        models.MarketPriceHistory.crop_name.ilike(f"%{crop}%")
    ).order_by(models.MarketPriceHistory.date.asc()).all()

    if not history:
        # Fallback to general history simulation
        crop_data = ai_engine.predict_crop_price(crop, "Pune")
        return {
            "market_id": market_id,
            "crop": crop,
            "labels": crop_data["history"]["labels"],
            "modal_prices": crop_data["history"]["prices"],
            "points": [
                {"date": l, "modal_price": p, "min_price": round(p * 0.9, 1), "max_price": round(p * 1.1, 1)}
                for l, p in zip(crop_data["history"]["labels"], crop_data["history"]["prices"])
            ]
        }

    # Slice requested days
    records = history[-days:]
    return {
        "market_id": market_id,
        "crop": crop,
        "labels": [r.date[5:] for r in records], # MM-DD
        "modal_prices": [r.modal_price for r in records],
        "points": [
            {
                "date": r.date,
                "modal_price": r.modal_price,
                "min_price": r.min_price,
                "max_price": r.max_price,
                "arrivals_quintal": r.arrivals_quintal
            } for r in records
        ]
    }

@router.get("/search")
def search_markets_and_crops(query: str = Query(default=""), db: Session = Depends(get_db)):
    """
    Unified search across Market name, District, Taluka, and Crops.
    """
    if not query.strip():
        return []
    
    q_str = f"%{query.strip()}%"
    # Find matching markets
    markets = db.query(models.Market).filter(
        (models.Market.name.ilike(q_str)) |
        (models.Market.district.ilike(q_str)) |
        (models.Market.taluka.ilike(q_str))
    ).all()

    # Find matching crop prices
    prices = db.query(models.MarketPrice).filter(
        models.MarketPrice.crop_name.ilike(q_str)
    ).all()

    results = []
    seen = set()

    # Add direct price matches
    for p in prices:
        key = f"{p.market_id}_{p.crop_name}"
        if key not in seen:
            seen.add(key)
            results.append({
                "market_id": p.market_id,
                "market_name": p.mandi_name,
                "district": p.district,
                "crop_name": p.crop_name,
                "modal_price": p.modal_price,
                "min_price": p.min_price,
                "max_price": p.max_price,
                "arrivals_quintal": p.arrivals_quintal,
                "price_trend": p.price_trend,
                "last_updated": p.last_updated_time
            })

    # Add markets
    for m in markets:
        if m.id not in [r.get("market_id") for r in results]:
            m_prices = db.query(models.MarketPrice).filter(models.MarketPrice.market_id == m.id).all()
            for mp in m_prices[:2]:
                results.append({
                    "market_id": m.id,
                    "market_name": m.name,
                    "district": m.district,
                    "crop_name": mp.crop_name,
                    "modal_price": mp.modal_price,
                    "min_price": mp.min_price,
                    "max_price": mp.max_price,
                    "arrivals_quintal": mp.arrivals_quintal,
                    "price_trend": mp.price_trend,
                    "last_updated": mp.last_updated_time
                })

    return results

@router.get("/prices")
def get_prices(crop: str = Query(default="Tomato"), db: Session = Depends(get_db)):
    prices = db.query(models.MarketPrice).filter(models.MarketPrice.crop_name.ilike(f"%{crop}%")).all()
    if not prices:
        prices = db.query(models.MarketPrice).all()
    return prices

@router.get("/price-forecast")
@router.get("/ai-prediction") # alias for backwards compatibility
def get_price_forecast(crop: str = "Tomato", location: str = "Pune"):
    return ai_engine.predict_crop_price(crop, location)

@router.get("/best-market")
def get_best_market_recommendation(crop: str = "Tomato", quantity_kg: float = 500.0, location: str = "Pune"):
    return ai_engine.calculate_best_market(crop, quantity_kg, location)

@router.get("/demand-forecast")
def get_demand_forecast(crop: str = "Tomato"):
    return ai_engine.predict_demand_trend(crop)


@router.get("/nearby-comparison")
def get_nearby_market_comparison(
    crop: str = Query(default="Tomato"),
    current_market_id: int = Query(default=1),
    quantity_kg: float = Query(default=1000.0),
    db: Session = Depends(get_db)
):
    """
    Side-by-side comparison of nearby mandis (Price, Distance, Transport Cost, Net Profit).
    """
    cur_mkt = db.query(models.Market).filter(models.Market.id == current_market_id).first()
    cur_lat = cur_mkt.latitude if cur_mkt else 18.5204
    cur_lng = cur_mkt.longitude if cur_mkt else 73.8567

    # Find prices for this crop across markets
    prices = db.query(models.MarketPrice).filter(
        models.MarketPrice.crop_name.ilike(f"%{crop}%")
    ).all()

    comparison = []
    import math

    def calc_dist(lat1, lon1, lat2, lon2):
        if not lat1 or not lon1 or not lat2 or not lon2:
            return 45.0
        # Haversine distance
        R = 6371.0
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        return round(R * c, 1)

    for p in prices:
        mkt = db.query(models.Market).filter(models.Market.id == p.market_id).first()
        if not mkt:
            continue
        dist = calc_dist(cur_lat, cur_lng, mkt.latitude, mkt.longitude)
        
        # Transport rate formula: Base loading + ₹16.5/km
        if dist <= 10:
            freight = 500.0
        elif dist <= 30:
            freight = 850.0
        else:
            freight = round(350.0 + (dist * 16.5), 0)
        
        transport_per_kg = round(freight / max(1.0, quantity_kg), 2)
        gross_rev = round(p.modal_price * quantity_kg, 2)
        net_rev = round(gross_rev - freight, 2)
        net_per_qtl = round((net_rev / max(1.0, quantity_kg)) * 100, 2)

        comparison.append({
            "market_id": mkt.id,
            "market_name": mkt.name,
            "district": mkt.district,
            "crop_name": p.crop_name,
            "variety": p.variety,
            "modal_price": p.modal_price,
            "min_price": p.min_price,
            "max_price": p.max_price,
            "distance_km": dist,
            "transport_cost_total": freight,
            "transport_cost_per_kg": transport_per_kg,
            "gross_revenue": gross_rev,
            "net_revenue": net_rev,
            "net_profit_per_quintal": net_per_qtl,
            "price_trend": p.price_trend,
            "is_current": mkt.id == current_market_id
        })

    # Sort by net profit descending
    comparison.sort(key=lambda x: x["net_revenue"], reverse=True)
    if comparison:
        comparison[0]["is_highest_net"] = True

    return {
        "crop": crop,
        "quantity_kg": quantity_kg,
        "reference_market": cur_mkt.name if cur_mkt else "Selected APMC",
        "comparison": comparison[:8]
    }
