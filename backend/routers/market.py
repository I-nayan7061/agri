from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from database import get_db
import models
import ai_engine

router = APIRouter(prefix="/api/market", tags=["market"])

@router.get("/prices")
def get_prices(crop: str = Query(default="Tomato"), db: Session = Depends(get_db)):
    prices = db.query(models.MarketPrice).filter(models.MarketPrice.crop_name.ilike(f"%{crop}%")).all()
    if not prices:
        # fallback to standard AI dataset
        prices = db.query(models.MarketPrice).all()
    return prices

@router.get("/ai-prediction")
def get_ai_price_prediction(crop: str = "Tomato", location: str = "Pune"):
    return ai_engine.predict_crop_price(crop, location)

@router.get("/best-market")
def get_best_market_recommendation(crop: str = "Tomato", quantity_kg: float = 500.0, location: str = "Pune"):
    return ai_engine.calculate_best_market(crop, quantity_kg, location)

@router.get("/demand-forecast")
def get_demand_forecast(crop: str = "Tomato"):
    return ai_engine.predict_demand_trend(crop)
