from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from database import get_db
from auth_guard import get_current_user_required
import models

router = APIRouter(prefix="/api/orders", tags=["orders"])

class RaiseDisputeRequest(BaseModel):
    order_id: int
    user_id: int
    reason: str
    proof_image: Optional[str] = None

@router.get("/")
def get_orders(user_id: Optional[int] = None, role: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.Order)
    if user_id and role:
        if role == "farmer":
            query = query.filter(models.Order.farmer_id == user_id)
        elif role == "buyer":
            query = query.filter(models.Order.buyer_id == user_id)
        elif role == "transporter":
            query = query.filter(models.Order.transporter_id == user_id)
            
    orders = query.order_by(models.Order.created_at.desc()).all()
    enriched = []
    for ord in orders:
        farmer = db.query(models.User).filter(models.User.id == ord.farmer_id).first()
        buyer = db.query(models.User).filter(models.User.id == ord.buyer_id).first()
        transporter = db.query(models.User).filter(models.User.id == ord.transporter_id).first() if ord.transporter_id else None

        enriched.append({
            "id": ord.id,
            "crop_name": ord.crop_name,
            "quantity_kg": ord.quantity_kg,
            "crop_price_per_kg": ord.crop_price_per_kg,
            "crop_total_amount": ord.crop_total_amount,
            "transport_fee": ord.transport_fee,
            "total_order_amount": ord.total_order_amount,
            "escrow_status": ord.escrow_status,
            "order_status": ord.order_status,
            "delivery_otp": ord.delivery_otp,
            "farmer_name": farmer.name if farmer else "Farmer",
            "buyer_name": buyer.name if buyer else "Buyer",
            "transporter_name": transporter.name if transporter else "Not yet assigned",
            "created_at": ord.created_at
        })
    return enriched

@router.get("/{order_id}")
def get_order_details(order_id: int, db: Session = Depends(get_db)):
    ord = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not ord:
        raise HTTPException(status_code=404, detail="Order not found")

    farmer = db.query(models.User).filter(models.User.id == ord.farmer_id).first()
    buyer = db.query(models.User).filter(models.User.id == ord.buyer_id).first()
    transporter = db.query(models.User).filter(models.User.id == ord.transporter_id).first() if ord.transporter_id else None
    trip = db.query(models.LogisticsTrip).filter(models.LogisticsTrip.order_id == ord.id).first()

    return {
        "id": ord.id,
        "crop_name": ord.crop_name,
        "quantity_kg": ord.quantity_kg,
        "crop_price_per_kg": ord.crop_price_per_kg,
        "crop_total_amount": ord.crop_total_amount,
        "transport_fee": ord.transport_fee,
        "total_order_amount": ord.total_order_amount,
        "escrow_status": ord.escrow_status,
        "order_status": ord.order_status,
        "delivery_otp": ord.delivery_otp,
        "farmer": {"id": farmer.id, "name": farmer.name, "phone": farmer.phone, "location": farmer.village_or_city} if farmer else None,
        "buyer": {"id": buyer.id, "name": buyer.name, "phone": buyer.phone, "location": buyer.village_or_city} if buyer else None,
        "transporter": {"id": transporter.id, "name": transporter.name, "phone": transporter.phone} if transporter else None,
        "trip": {
            "vehicle_number": trip.vehicle_number if trip else "N/A",
            "current_status": trip.current_status if trip else "PENDING",
            "distance_km": trip.distance_km if trip else 0
        } if trip else None
    }

@router.post("/dispute")
def raise_dispute(req: RaiseDisputeRequest, current_user: models.User = Depends(get_current_user_required), db: Session = Depends(get_db)):
    order = db.query(models.Order).filter(models.Order.id == req.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    order.order_status = "DISPUTED"
    dispute = models.Dispute(
        order_id=req.order_id,
        raised_by_user_id=req.user_id,
        reason=req.reason,
        proof_image=req.proof_image,
        status="OPEN"
    )
    db.add(dispute)
    db.commit()

    return {"success": True, "message": "Dispute reported to AgroMitra Admin", "dispute_id": dispute.id}
