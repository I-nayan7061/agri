from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from database import get_db
from auth_guard import get_current_user_required
import models

router = APIRouter(prefix="/api/transporter", tags=["transporter"])

class AcceptTripRequest(BaseModel):
    order_id: int
    transporter_id: int
    vehicle_number: Optional[str] = "MH-12-AB-5678"
    vehicle_type: Optional[str] = "Mini Truck (1.5 Ton)"

class UpdateTripStatusRequest(BaseModel):
    order_id: int
    new_status: str # 'PICKED_UP', 'IN_TRANSIT', 'ARRIVED', 'DELIVERED'
    delivery_otp: Optional[str] = None

@router.get("/available-loads")
def get_available_loads(db: Session = Depends(get_db)):
    """
    T2. Available Transport / Load Board
    Shows orders where transport has not yet been assigned.
    """
    unassigned_orders = db.query(models.Order).filter(models.Order.transporter_id == None).all()
    loads = []
    for ord in unassigned_orders:
        farmer = db.query(models.User).filter(models.User.id == ord.farmer_id).first()
        buyer = db.query(models.User).filter(models.User.id == ord.buyer_id).first()
        loads.append({
            "order_id": ord.id,
            "crop_name": ord.crop_name,
            "quantity_kg": ord.quantity_kg,
            "pickup_location": farmer.village_or_city if farmer else "Baramati, Pune",
            "drop_location": buyer.village_or_city if buyer else "Vashi, Mumbai",
            "distance_km": 140.0,
            "freight_fare": ord.transport_fee,
            "created_at": ord.created_at
        })
    return loads

@router.post("/accept-load")
def accept_load(req: AcceptTripRequest, current_user: models.User = Depends(get_current_user_required), db: Session = Depends(get_db)):
    """
    T3. Transport Assignment
    Transporter claims load from the available pool.
    """
    order = db.query(models.Order).filter(models.Order.id == req.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    order.transporter_id = req.transporter_id
    order.order_status = "TRANSPORT_ASSIGNED"

    trip = models.LogisticsTrip(
        order_id=order.id,
        transporter_id=req.transporter_id,
        vehicle_number=req.vehicle_number,
        vehicle_type=req.vehicle_type,
        pickup_address="Baramati Farm Cluster, Pune",
        drop_address="Vashi APMC Central Terminal, Mumbai",
        distance_km=140.0,
        freight_fare=order.transport_fee,
        current_status="ASSIGNED"
    )
    db.add(trip)
    db.commit()
    db.refresh(trip)

    return {"success": True, "message": "Trip accepted successfully!", "trip": trip}

@router.get("/my-trips")
def get_my_trips(transporter_id: int = 4, db: Session = Depends(get_db)):
    trips = db.query(models.LogisticsTrip).filter(models.LogisticsTrip.transporter_id == transporter_id).all()
    enriched = []
    for t in trips:
        order = db.query(models.Order).filter(models.Order.id == t.order_id).first()
        enriched.append({
            "trip_id": t.id,
            "order_id": t.order_id,
            "crop_name": order.crop_name if order else "Produce",
            "quantity_kg": order.quantity_kg if order else 500,
            "pickup_address": t.pickup_address,
            "drop_address": t.drop_address,
            "distance_km": t.distance_km,
            "freight_fare": t.freight_fare,
            "current_status": t.current_status,
            "order_status": order.order_status if order else "IN_TRANSIT"
        })
    return enriched

@router.post("/update-status")
def update_status(req: UpdateTripStatusRequest, current_user: models.User = Depends(get_current_user_required), db: Session = Depends(get_db)):
    """
    T4. Delivery Tracking Status Progression
    """
    order = db.query(models.Order).filter(models.Order.id == req.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    trip = db.query(models.LogisticsTrip).filter(models.LogisticsTrip.order_id == req.order_id).first()

    if req.new_status == "DELIVERED":
        # Strict security check: Valid recipient Delivery OTP is required to release escrow funds
        if not req.delivery_otp or req.delivery_otp.strip() != order.delivery_otp.strip():
            raise HTTPException(
                status_code=400, 
                detail="Invalid or missing Delivery Verification OTP. Recipient OTP is strictly required to confirm delivery and release escrow funds."
            )
        order.order_status = "DELIVERED"
        order.escrow_status = "RELEASED"
        if trip:
            trip.current_status = "DELIVERED"
        
        # Release funds notification
        n_farmer = models.Notification(
            user_id=order.farmer_id,
            title="💰 Payout Released!",
            message=f"₹{order.crop_total_amount} released from escrow for Order #{order.id}.",
            type="PAYMENT"
        )
        db.add(n_farmer)
    else:
        order.order_status = req.new_status
        if trip:
            trip.current_status = req.new_status

    db.commit()
    return {"success": True, "message": f"Status updated to {req.new_status}", "order_status": order.order_status}


class AddVehicleRequest(BaseModel):
    transporter_id: int
    vehicle_number: str
    vehicle_type: str = "Mini Truck (1.5 Ton)"
    capacity_tons: float = 1.5

@router.get("/vehicles")
def get_transporter_vehicles(transporter_id: int = 4, db: Session = Depends(get_db)):
    vehicles = db.query(models.Vehicle).filter(models.Vehicle.transporter_id == transporter_id).all()
    if not vehicles:
        # Seed default vehicle if none
        v = models.Vehicle(
            transporter_id=transporter_id,
            vehicle_number="MH-12-AB-5678",
            vehicle_type="Mini Truck (1.5 Ton)",
            capacity_tons=1.5,
            rc_verified=True,
            is_available=True
        )
        db.add(v)
        db.commit()
        db.refresh(v)
        vehicles = [v]
    return vehicles

@router.post("/vehicles")
def add_transporter_vehicle(req: AddVehicleRequest, db: Session = Depends(get_db)):
    v = models.Vehicle(
        transporter_id=req.transporter_id,
        vehicle_number=req.vehicle_number,
        vehicle_type=req.vehicle_type,
        capacity_tons=req.capacity_tons,
        rc_verified=True,
        is_available=True
    )
    db.add(v)
    db.commit()
    db.refresh(v)
    return {"success": True, "message": "Vehicle registered successfully", "vehicle": v}

@router.post("/vehicles/toggle/{vehicle_id}")
def toggle_vehicle_availability(vehicle_id: int, db: Session = Depends(get_db)):
    v = db.query(models.Vehicle).filter(models.Vehicle.id == vehicle_id).first()
    if not v:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    v.is_available = not v.is_available
    db.commit()
    return {"success": True, "is_available": v.is_available}
