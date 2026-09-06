from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from database import get_db
from auth_guard import get_current_user_required, get_current_user_optional
import models
import ai_engine

router = APIRouter(prefix="/api/farmer", tags=["farmer"])

class CropCreate(BaseModel):
    farmer_id: int
    name: str
    variety: Optional[str] = "Standard"
    quantity_kg: float
    quality_grade: Optional[str] = "Grade A"
    expected_price_per_kg: float
    harvest_date: Optional[str] = "2026-09-15"
    location: Optional[str] = "Baramati, Pune"
    photo_url: Optional[str] = None

class OfferNegotiate(BaseModel):
    offer_id: int
    farmer_id: int
    counter_price: float
    note: Optional[str] = ""

@router.get("/crops")
def get_farmer_crops(farmer_id: int = 1, db: Session = Depends(get_db)):
    crops = db.query(models.Crop).filter(models.Crop.farmer_id == farmer_id).all()
    return crops

@router.post("/analyze-quality")
async def analyze_crop_quality(crop_name: str = Form("Tomato"), file: UploadFile = File(...)):
    """
    Real Computer Vision Crop Quality Evaluation
    Analyzes pixel distribution, ripeness histogram, and defect indices.
    """
    contents = await file.read()
    result = ai_engine.analyze_uploaded_crop_image(contents, crop_name)
    return result

@router.post("/crops")
def add_crop(crop_in: CropCreate, current_user: models.User = Depends(get_current_user_required), db: Session = Depends(get_db)):
    crop = models.Crop(
        farmer_id=crop_in.farmer_id,
        name=crop_in.name,
        variety=crop_in.variety,
        quantity_kg=crop_in.quantity_kg,
        quality_grade=crop_in.quality_grade or "Grade A",
        quality_confidence=0.92,
        expected_price_per_kg=crop_in.expected_price_per_kg,
        harvest_date=crop_in.harvest_date,
        location=crop_in.location,
        photo_url=crop_in.photo_url,
        status="AVAILABLE"
    )
    db.add(crop)
    db.commit()
    db.refresh(crop)

    return {
        "success": True,
        "crop": crop
    }

@router.get("/matched-buyers")
def get_matched_buyers(crop_id: int = 1, db: Session = Depends(get_db)):
    crop = db.query(models.Crop).filter(models.Crop.id == crop_id).first()
    if not crop:
        crop_data = {"name": "Tomato", "quality_grade": "Grade A", "quantity_kg": 500, "expected_price_per_kg": 30}
    else:
        crop_data = {
            "name": crop.name,
            "quality_grade": crop.quality_grade,
            "quantity_kg": crop.quantity_kg,
            "expected_price_per_kg": crop.expected_price_per_kg
        }

    requirements = db.query(models.BuyerRequirement).filter(models.BuyerRequirement.status == "ACTIVE").all()
    matches = []

    for req in requirements:
        buyer = db.query(models.User).filter(models.User.id == req.buyer_id).first()
        req_data = {
            "crop_name": req.crop_name,
            "quality_grade": req.quality_grade,
            "quantity_kg": req.quantity_kg,
            "max_price_per_kg": req.max_price_per_kg,
            "distance_km": 65.0
        }
        score_res = ai_engine.calculate_match_score(crop_data, req_data)
        
        matches.append({
            "requirement_id": req.id,
            "buyer_id": req.buyer_id,
            "buyer_name": buyer.name if buyer else "Verified Buyer",
            "buyer_location": req.delivery_location,
            "crop_name": req.crop_name,
            "quantity_needed_kg": req.quantity_kg,
            "max_offered_price": req.max_price_per_kg,
            "match_score": score_res["match_score"],
            "match_breakdown": score_res["breakdown"],
            "is_verified": True
        })

    matches.sort(key=lambda x: x["match_score"], reverse=True)
    return matches

@router.get("/offers")
def get_farmer_offers(farmer_id: int = 1, db: Session = Depends(get_db)):
    offers = db.query(models.Offer).filter(models.Offer.farmer_id == farmer_id).all()
    enriched_offers = []
    for off in offers:
        buyer = db.query(models.User).filter(models.User.id == off.buyer_id).first()
        crop = db.query(models.Crop).filter(models.Crop.id == off.crop_id).first()
        enriched_offers.append({
            "id": off.id,
            "crop_id": off.crop_id,
            "crop_name": crop.name if crop else "Crop",
            "buyer_id": off.buyer_id,
            "buyer_name": buyer.name if buyer else "Buyer",
            "proposed_price_per_kg": off.proposed_price_per_kg,
            "quantity_kg": off.quantity_kg,
            "total_amount": off.total_amount,
            "pickup_location": off.pickup_location,
            "delivery_location": off.delivery_location,
            "status": off.status,
            "last_action_by": off.last_action_by,
            "negotiation_history": off.negotiation_history or []
        })
    return enriched_offers

@router.post("/offers/accept/{offer_id}")
def accept_offer(offer_id: int, current_user: models.User = Depends(get_current_user_required), db: Session = Depends(get_db)):
    offer = db.query(models.Offer).filter(models.Offer.id == offer_id).first()
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")
    
    offer.status = "ACCEPTED"
    offer.last_action_by = "farmer"

    # Create Order automatically
    order = models.Order(
        offer_id=offer.id,
        crop_id=offer.crop_id,
        farmer_id=offer.farmer_id,
        buyer_id=offer.buyer_id,
        transporter_id=None,
        crop_name=offer.crop.name if offer.crop else "Tomato",
        quantity_kg=offer.quantity_kg,
        crop_price_per_kg=offer.proposed_price_per_kg,
        crop_total_amount=offer.total_amount,
        transport_fee=1200.0,
        total_order_amount=offer.total_amount + 1200.0,
        escrow_status="DEPOSITED",
        order_status="CREATED",
        delivery_otp="4829"
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    # Notification
    n1 = models.Notification(
        user_id=offer.buyer_id,
        title="🎉 Deal Confirmed!",
        message=f"Farmer accepted your offer of ₹{offer.proposed_price_per_kg}/KG for {offer.quantity_kg} KG. Escrow funds locked.",
        type="ORDER"
    )
    db.add(n1)
    db.commit()

    return {"success": True, "message": "Offer accepted and order created!", "order_id": order.id}

@router.post("/offers/counter")
def counter_offer(req: OfferNegotiate, current_user: models.User = Depends(get_current_user_required), db: Session = Depends(get_db)):
    offer = db.query(models.Offer).filter(models.Offer.id == req.offer_id).first()
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")
    
    history = list(offer.negotiation_history or [])
    history.append({
        "sender": "farmer",
        "price": req.counter_price,
        "note": req.note or f"Farmer countered at ₹{req.counter_price}/kg",
        "timestamp": "Just now"
    })

    offer.proposed_price_per_kg = req.counter_price
    offer.total_amount = req.counter_price * offer.quantity_kg
    offer.status = "COUNTERED"
    offer.last_action_by = "farmer"
    offer.negotiation_history = history

    # Notify Buyer of Farmer's Counter
    n = models.Notification(
        user_id=offer.buyer_id,
        title="💬 Farmer Countered Your Offer!",
        message=f"Farmer countered at ₹{req.counter_price}/KG for {offer.quantity_kg} KG of {offer.crop.name if offer.crop else 'crop'}.",
        type="OFFER"
    )
    db.add(n)

    db.commit()
    return {
        "success": True, 
        "message": "Counter-offer sent to buyer", 
        "offer": {
            "id": offer.id,
            "crop_id": offer.crop_id,
            "buyer_id": offer.buyer_id,
            "farmer_id": offer.farmer_id,
            "proposed_price_per_kg": offer.proposed_price_per_kg,
            "quantity_kg": offer.quantity_kg,
            "total_amount": offer.total_amount,
            "status": offer.status,
            "last_action_by": offer.last_action_by
        }
    }

@router.delete("/crops/{crop_id}")
def delete_crop(crop_id: int, current_user: models.User = Depends(get_current_user_required), db: Session = Depends(get_db)):
    crop = db.query(models.Crop).filter(models.Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop listing not found")
    db.delete(crop)
    db.commit()
    return {"success": True, "message": f"Crop listing #{crop_id} removed"}
