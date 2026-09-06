from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from database import get_db
from auth_guard import get_current_user_required, get_current_user_optional
import models
import ai_engine

router = APIRouter(prefix="/api/buyer", tags=["buyer"])

class RequirementCreate(BaseModel):
    buyer_id: int
    crop_name: str
    quantity_kg: float
    quality_grade: Optional[str] = "Grade A"
    max_price_per_kg: float
    deadline_date: Optional[str] = "2026-09-20"
    delivery_location: Optional[str] = "Mumbai Central APMC"

class SendOfferRequest(BaseModel):
    buyer_id: int
    crop_id: int
    proposed_price_per_kg: float
    quantity_kg: float
    pickup_location: Optional[str] = "Farmer Location"
    delivery_location: Optional[str] = "Buyer Warehouse"

class BuyerCounterRequest(BaseModel):
    offer_id: int
    buyer_id: int
    counter_price: float
    note: Optional[str] = ""

@router.get("/requirements")
def get_buyer_requirements(buyer_id: int = 2, db: Session = Depends(get_db)):
    reqs = db.query(models.BuyerRequirement).filter(models.BuyerRequirement.buyer_id == buyer_id).all()
    return reqs

@router.post("/requirements")
def post_requirement(req_in: RequirementCreate, current_user: models.User = Depends(get_current_user_required), db: Session = Depends(get_db)):
    new_req = models.BuyerRequirement(
        buyer_id=req_in.buyer_id,
        crop_name=req_in.crop_name,
        quantity_kg=req_in.quantity_kg,
        quality_grade=req_in.quality_grade,
        max_price_per_kg=req_in.max_price_per_kg,
        deadline_date=req_in.deadline_date,
        delivery_location=req_in.delivery_location,
        status="ACTIVE"
    )
    db.add(new_req)
    db.commit()
    db.refresh(new_req)
    return {"success": True, "requirement": new_req}

@router.get("/matched-farmers")
def get_matched_farmers(requirement_id: Optional[int] = None, crop_name: Optional[str] = "Tomato", db: Session = Depends(get_db)):
    if requirement_id:
        req = db.query(models.BuyerRequirement).filter(models.BuyerRequirement.id == requirement_id).first()
        if req:
            crop_name = req.crop_name
            target_grade = req.quality_grade
            max_price = req.max_price_per_kg
            target_qty = req.quantity_kg
        else:
            target_grade = "Grade A"
            max_price = 32.0
            target_qty = 1000.0
    else:
        target_grade = "Grade A"
        max_price = 32.0
        target_qty = 1000.0

    crops = db.query(models.Crop).filter(models.Crop.status == "AVAILABLE").all()
    matched_list = []

    for c in crops:
        farmer = db.query(models.User).filter(models.User.id == c.farmer_id).first()
        crop_data = {
            "name": c.name,
            "quality_grade": c.quality_grade,
            "quantity_kg": c.quantity_kg,
            "expected_price_per_kg": c.expected_price_per_kg
        }
        req_data = {
            "crop_name": crop_name,
            "quality_grade": target_grade,
            "quantity_kg": target_qty,
            "max_price_per_kg": max_price,
            "distance_km": 40.0
        }
        score_res = ai_engine.calculate_match_score(crop_data, req_data)

        matched_list.append({
            "crop_id": c.id,
            "farmer_id": c.farmer_id,
            "farmer_name": farmer.name if farmer else "Farmer",
            "village": farmer.village_or_city if farmer else "Pune",
            "crop_name": c.name,
            "variety": c.variety,
            "available_quantity_kg": c.quantity_kg,
            "quality_grade": c.quality_grade,
            "expected_price": c.expected_price_per_kg,
            "match_score": score_res["match_score"],
            "match_breakdown": score_res["breakdown"]
        })

    matched_list.sort(key=lambda x: x["match_score"], reverse=True)
    return matched_list

@router.post("/offers")
def send_offer(offer_in: SendOfferRequest, current_user: models.User = Depends(get_current_user_required), db: Session = Depends(get_db)):
    crop = db.query(models.Crop).filter(models.Crop.id == offer_in.crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop not found")

    total_val = offer_in.proposed_price_per_kg * offer_in.quantity_kg
    new_offer = models.Offer(
        crop_id=offer_in.crop_id,
        buyer_id=offer_in.buyer_id,
        farmer_id=crop.farmer_id,
        proposed_price_per_kg=offer_in.proposed_price_per_kg,
        quantity_kg=offer_in.quantity_kg,
        total_amount=total_val,
        pickup_location=offer_in.pickup_location,
        delivery_location=offer_in.delivery_location,
        status="PENDING",
        last_action_by="buyer",
        negotiation_history=[
            {
                "sender": "buyer",
                "price": offer_in.proposed_price_per_kg,
                "note": f"Direct offer sent for {offer_in.quantity_kg} KG @ ₹{offer_in.proposed_price_per_kg}/kg",
                "timestamp": "Just now"
            }
        ]
    )
    db.add(new_offer)
    db.commit()
    db.refresh(new_offer)

    # Notify farmer
    n = models.Notification(
        user_id=crop.farmer_id,
        title="🤝 New Buyer Offer!",
        message=f"Buyer offered ₹{offer_in.proposed_price_per_kg}/kg for {offer_in.quantity_kg} KG of {crop.name}.",
        type="OFFER"
    )
    db.add(n)
    db.commit()

    return {
        "success": True, 
        "message": "Offer sent successfully!", 
        "offer": {
            "id": new_offer.id,
            "crop_id": new_offer.crop_id,
            "buyer_id": new_offer.buyer_id,
            "farmer_id": new_offer.farmer_id,
            "proposed_price_per_kg": new_offer.proposed_price_per_kg,
            "quantity_kg": new_offer.quantity_kg,
            "total_amount": new_offer.total_amount,
            "status": new_offer.status,
            "last_action_by": new_offer.last_action_by
        }
    }

@router.post("/offers/counter")
def buyer_counter_offer(req: BuyerCounterRequest, current_user: models.User = Depends(get_current_user_required), db: Session = Depends(get_db)):
    offer = db.query(models.Offer).filter(models.Offer.id == req.offer_id).first()
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")

    history = list(offer.negotiation_history or [])
    history.append({
        "sender": "buyer",
        "price": req.counter_price,
        "note": req.note or f"Buyer revised offer to ₹{req.counter_price}/kg",
        "timestamp": "Just now"
    })

    offer.proposed_price_per_kg = req.counter_price
    offer.total_amount = req.counter_price * offer.quantity_kg
    offer.status = "COUNTERED"
    offer.last_action_by = "buyer"
    offer.negotiation_history = history

    # Notify farmer of revised counter
    n = models.Notification(
        user_id=offer.farmer_id,
        title="💬 Buyer Countered Offer!",
        message=f"Buyer revised offer to ₹{req.counter_price}/KG for {offer.quantity_kg} KG of {offer.crop.name if offer.crop else 'crop'}.",
        type="OFFER"
    )
    db.add(n)

    db.commit()
    return {
        "success": True, 
        "message": "Revised offer sent to farmer", 
        "offer": {
            "id": offer.id,
            "proposed_price_per_kg": offer.proposed_price_per_kg,
            "quantity_kg": offer.quantity_kg,
            "total_amount": offer.total_amount,
            "status": offer.status,
            "last_action_by": offer.last_action_by
        }
    }


@router.get("/offers")
def get_buyer_offers(buyer_id: int = 2, db: Session = Depends(get_db)):
    offers = db.query(models.Offer).filter(models.Offer.buyer_id == buyer_id).all()
    enriched_offers = []
    for off in offers:
        farmer = db.query(models.User).filter(models.User.id == off.farmer_id).first()
        crop = db.query(models.Crop).filter(models.Crop.id == off.crop_id).first()
        enriched_offers.append({
            "id": off.id,
            "crop_id": off.crop_id,
            "crop_name": crop.name if crop else "Crop",
            "crop_variety": crop.variety if crop else "",
            "farmer_id": off.farmer_id,
            "farmer_name": farmer.name if farmer else "Farmer",
            "farmer_location": farmer.village_or_city if farmer else "Pune",
            "proposed_price_per_kg": off.proposed_price_per_kg,
            "quantity_kg": off.quantity_kg,
            "total_amount": off.total_amount,
            "status": off.status,
            "last_action_by": off.last_action_by,
            "negotiation_history": off.negotiation_history or []
        })
    return enriched_offers

@router.post("/offers/accept/{offer_id}")
def accept_buyer_counter_offer(offer_id: int, current_user: models.User = Depends(get_current_user_required), db: Session = Depends(get_db)):
    offer = db.query(models.Offer).filter(models.Offer.id == offer_id).first()
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")
    
    offer.status = "ACCEPTED"
    offer.last_action_by = "buyer"

    order = models.Order(
        offer_id=offer.id,
        crop_id=offer.crop_id,
        farmer_id=offer.farmer_id,
        buyer_id=offer.buyer_id,
        transporter_id=None,
        crop_name=offer.crop.name if offer.crop else "Crop",
        quantity_kg=offer.quantity_kg,
        crop_price_per_kg=offer.proposed_price_per_kg,
        crop_total_amount=offer.total_amount,
        transport_fee=1200.0,
        total_order_amount=offer.total_amount + 1200.0,
        escrow_status="DEPOSITED",
        order_status="CREATED",
        delivery_otp="5921"
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    # Notify farmer
    n1 = models.Notification(
        user_id=offer.farmer_id,
        title="🎉 Deal Confirmed by Buyer!",
        message=f"Buyer accepted your counter of ₹{offer.proposed_price_per_kg}/KG for {offer.quantity_kg} KG. Escrow funds locked.",
        type="ORDER"
    )
    db.add(n1)
    db.commit()

    return {"success": True, "message": "Deal confirmed and order created!", "order_id": order.id}

@router.get("/all-crops")
def get_all_available_crops(
    crop_name: Optional[str] = None,
    quality_grade: Optional[str] = None,
    district: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Marketplace directory: Browse all available farmer lots with filters.
    """
    query = db.query(models.Crop).filter(models.Crop.status == "AVAILABLE")
    if crop_name and crop_name != "All":
        query = query.filter(models.Crop.name.ilike(f"%{crop_name}%"))
    if quality_grade and quality_grade != "All":
        query = query.filter(models.Crop.quality_grade == quality_grade)
    
    crops = query.all()
    results = []
    for c in crops:
        farmer = db.query(models.User).filter(models.User.id == c.farmer_id).first()
        f_dist = farmer.district if farmer else "Pune"
        if district and district != "All" and district.lower() not in f_dist.lower():
            continue
        results.append({
            "id": c.id,
            "farmer_id": c.farmer_id,
            "farmer_name": farmer.name if farmer else "Verified Farmer",
            "farmer_phone": farmer.phone if farmer else "9876543210",
            "village": farmer.village_or_city if farmer else "Baramati",
            "district": f_dist,
            "name": c.name,
            "variety": c.variety or "Commercial",
            "quantity_kg": c.quantity_kg,
            "quality_grade": c.quality_grade or "Grade A",
            "quality_confidence": c.quality_confidence or 0.92,
            "expected_price_per_kg": c.expected_price_per_kg,
            "harvest_date": c.harvest_date or "2026-09-15",
            "location": c.location or "Farm Gate",
            "photo_url": c.photo_url,
            "status": c.status
        })
    return results
