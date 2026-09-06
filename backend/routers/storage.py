from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from pydantic import BaseModel
from database import get_db
from auth_guard import get_current_user_required
import models

router = APIRouter(prefix="/api/storage", tags=["storage"])

class StorageBookingRequest(BaseModel):
    user_id: int
    warehouse_id: int
    crop_name: str
    quantity_quintals: float
    start_date: str
    duration_months: int = 1

@router.get("/warehouses")
def get_warehouses(district: Optional[str] = None, type: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.Warehouse).filter(models.Warehouse.is_verified == True)
    if district and district != "All":
        query = query.filter(models.Warehouse.district.ilike(f"%{district}%"))
    if type and type != "All":
        query = query.filter(models.Warehouse.warehouse_type == type)
    return query.all()

@router.post("/book")
def book_storage(req: StorageBookingRequest, current_user: models.User = Depends(get_current_user_required), db: Session = Depends(get_db)):
    wh = db.query(models.Warehouse).filter(models.Warehouse.id == req.warehouse_id).first()
    if not wh:
        raise HTTPException(status_code=404, detail="Warehouse not found")
    
    total_cost = round(req.quantity_quintals * wh.rate_per_quintal_per_month * req.duration_months, 2)
    booking = models.StorageBooking(
        user_id=req.user_id,
        warehouse_id=req.warehouse_id,
        crop_name=req.crop_name,
        quantity_quintals=req.quantity_quintals,
        start_date=req.start_date,
        duration_months=req.duration_months,
        total_cost=total_cost,
        status="CONFIRMED"
    )
    db.add(booking)
    wh.available_mt = max(0.0, wh.available_mt - (req.quantity_quintals / 10.0))
    db.commit()
    db.refresh(booking)
    return {"success": True, "booking_id": booking.id, "total_cost": total_cost, "warehouse_name": wh.name, "status": "CONFIRMED"}

@router.get("/user/{user_id}")
def get_user_bookings(user_id: int, db: Session = Depends(get_db)):
    bookings = db.query(models.StorageBooking).filter(models.StorageBooking.user_id == user_id).all()
    results = []
    for b in bookings:
        wh = db.query(models.Warehouse).filter(models.Warehouse.id == b.warehouse_id).first()
        results.append({
            "id": b.id,
            "crop_name": b.crop_name,
            "quantity_quintals": b.quantity_quintals,
            "start_date": b.start_date,
            "duration_months": b.duration_months,
            "total_cost": b.total_cost,
            "status": b.status,
            "warehouse_name": wh.name if wh else "Unknown",
            "district": wh.district if wh else "",
            "address": wh.address if wh else "",
            "created_at": b.created_at.strftime("%Y-%m-%d %H:%M") if b.created_at else ""
        })
    return results
