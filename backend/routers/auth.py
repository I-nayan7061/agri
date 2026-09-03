from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from database import get_db
import models

router = APIRouter(prefix="/api/auth", tags=["auth"])

class SendOTPRequest(BaseModel):
    phone: str
    role: Optional[str] = "farmer"

class VerifyOTPRequest(BaseModel):
    phone: str
    otp: str
    name: Optional[str] = None
    role: Optional[str] = "farmer"
    village_or_city: Optional[str] = "Pune"
    preferred_language: Optional[str] = "en"

@router.post("/send-otp")
def send_otp(req: SendOTPRequest, db: Session = Depends(get_db)):
    # Demo simulated OTP
    return {
        "success": True,
        "message": f"OTP sent to +91 {req.phone}",
        "demo_otp": "123456"
    }

@router.post("/verify-otp")
def verify_otp(req: VerifyOTPRequest, db: Session = Depends(get_db)):
    if req.otp != "123456" and req.otp != "000000":
        raise HTTPException(status_code=400, detail="Invalid OTP code. Use demo code: 123456")
    
    user = db.query(models.User).filter(models.User.phone == req.phone).first()
    if not user:
        user = models.User(
            phone=req.phone,
            name=req.name or "New User",
            role=req.role or "farmer",
            village_or_city=req.village_or_city or "Pune",
            preferred_language=req.preferred_language or "en",
            is_verified=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    return {
        "success": True,
        "user": {
            "id": user.id,
            "name": user.name,
            "phone": user.phone,
            "role": user.role,
            "village_or_city": user.village_or_city,
            "preferred_language": user.preferred_language,
            "is_verified": user.is_verified
        },
        "token": f"jwt-token-demo-{user.id}-{user.role}"
    }

@router.get("/users")
def get_demo_users(db: Session = Depends(get_db)):
    users = db.query(models.User).all()
    return [{
        "id": u.id,
        "name": u.name,
        "phone": u.phone,
        "role": u.role,
        "village_or_city": u.village_or_city,
        "preferred_language": u.preferred_language,
        "is_verified": u.is_verified
    } for u in users]
