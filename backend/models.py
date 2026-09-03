from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    phone = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    role = Column(String, nullable=False) # 'farmer', 'buyer', 'transporter', 'admin'
    village_or_city = Column(String, default="Pune")
    state = Column(String, default="Maharashtra")
    latitude = Column(Float, default=18.5204)
    longitude = Column(Float, default=73.8567)
    preferred_language = Column(String, default="en") # 'en', 'hi', 'mr'
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    crops = relationship("Crop", back_populates="farmer", foreign_keys="Crop.farmer_id")
    requirements = relationship("BuyerRequirement", back_populates="buyer", foreign_keys="BuyerRequirement.buyer_id")
    notifications = relationship("Notification", back_populates="user")


class Crop(Base):
    __tablename__ = "crops"

    id = Column(Integer, primary_key=True, index=True)
    farmer_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String, nullable=False) # e.g. "Tomato", "Onion", "Wheat", "Potato", "Soybean"
    variety = Column(String, default="Standard")
    quantity_kg = Column(Float, nullable=False)
    quality_grade = Column(String, default="Grade A") # 'Grade A', 'Grade B', 'Grade C'
    quality_confidence = Column(Float, default=0.92)
    expected_price_per_kg = Column(Float, nullable=False)
    harvest_date = Column(String, default="2026-09-15")
    location = Column(String, default="Pune, Maharashtra")
    photo_url = Column(String, nullable=True)
    status = Column(String, default="AVAILABLE") # 'AVAILABLE', 'DEAL_IN_PROGRESS', 'SOLD'
    created_at = Column(DateTime, default=datetime.utcnow)

    farmer = relationship("User", back_populates="crops", foreign_keys=[farmer_id])
    offers = relationship("Offer", back_populates="crop")


class MarketPrice(Base):
    __tablename__ = "market_prices"

    id = Column(Integer, primary_key=True, index=True)
    mandi_name = Column(String, nullable=False)
    state = Column(String, default="Maharashtra")
    crop_name = Column(String, nullable=False)
    min_price = Column(Float, nullable=False)
    max_price = Column(Float, nullable=False)
    modal_price = Column(Float, nullable=False)
    unit = Column(String, default="kg")
    distance_km = Column(Float, default=25.0)
    transport_cost_per_kg = Column(Float, default=2.0)
    date = Column(String, default=datetime.utcnow().strftime("%Y-%m-%d"))
    price_trend = Column(String, default="UP") # 'UP', 'DOWN', 'STABLE'


class BuyerRequirement(Base):
    __tablename__ = "buyer_requirements"

    id = Column(Integer, primary_key=True, index=True)
    buyer_id = Column(Integer, ForeignKey("users.id"))
    crop_name = Column(String, nullable=False)
    quantity_kg = Column(Float, nullable=False)
    quality_grade = Column(String, default="Grade A")
    max_price_per_kg = Column(Float, nullable=False)
    deadline_date = Column(String, default="2026-09-20")
    delivery_location = Column(String, default="Mumbai Warehouse")
    status = Column(String, default="ACTIVE") # 'ACTIVE', 'FULFILLED', 'EXPIRED'
    created_at = Column(DateTime, default=datetime.utcnow)

    buyer = relationship("User", back_populates="requirements", foreign_keys=[buyer_id])
    offers = relationship("Offer", back_populates="requirement")


class Offer(Base):
    __tablename__ = "offers"

    id = Column(Integer, primary_key=True, index=True)
    requirement_id = Column(Integer, ForeignKey("buyer_requirements.id"), nullable=True)
    crop_id = Column(Integer, ForeignKey("crops.id"), nullable=True)
    buyer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    farmer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    proposed_price_per_kg = Column(Float, nullable=False)
    quantity_kg = Column(Float, nullable=False)
    total_amount = Column(Float, nullable=False)
    pickup_location = Column(String, default="Farmer Location")
    delivery_location = Column(String, default="Buyer Warehouse")
    status = Column(String, default="PENDING") # 'PENDING', 'COUNTERED', 'ACCEPTED', 'REJECTED'
    last_action_by = Column(String, default="buyer") # 'buyer', 'farmer'
    negotiation_history = Column(JSON, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)

    crop = relationship("Crop", back_populates="offers")
    requirement = relationship("BuyerRequirement", back_populates="offers")


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    offer_id = Column(Integer, ForeignKey("offers.id"), nullable=True)
    crop_id = Column(Integer, ForeignKey("crops.id"), nullable=True)
    farmer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    buyer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    transporter_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    crop_name = Column(String, nullable=False)
    quantity_kg = Column(Float, nullable=False)
    crop_price_per_kg = Column(Float, nullable=False)
    crop_total_amount = Column(Float, nullable=False)
    transport_fee = Column(Float, default=1200.0)
    total_order_amount = Column(Float, nullable=False)
    escrow_status = Column(String, default="DEPOSITED") # 'DEPOSITED', 'RELEASED', 'REFUNDED'
    order_status = Column(String, default="CREATED") # 'CREATED', 'TRANSPORT_ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'COMPLETED', 'DISPUTED'
    delivery_otp = Column(String, default="4829")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class LogisticsTrip(Base):
    __tablename__ = "logistics_trips"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    transporter_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    vehicle_number = Column(String, default="MH-12-AB-5678")
    vehicle_type = Column(String, default="Mini Truck (1.5 Ton)")
    pickup_address = Column(String, default="Pune Farm Cluster")
    drop_address = Column(String, default="Mumbai APMC Terminal")
    distance_km = Column(Float, default=65.0)
    freight_fare = Column(Float, default=1200.0)
    current_status = Column(String, default="ASSIGNED") # 'ASSIGNED', 'PICKUP_DONE', 'IN_TRANSIT', 'ARRIVED', 'DELIVERED'
    live_lat = Column(Float, default=18.6500)
    live_lng = Column(Float, default=73.7500)
    updated_at = Column(DateTime, default=datetime.utcnow)


class Dispute(Base):
    __tablename__ = "disputes"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    raised_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    reason = Column(String, nullable=False)
    proof_image = Column(String, nullable=True)
    status = Column(String, default="OPEN") # 'OPEN', 'RESOLVED', 'REJECTED'
    admin_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class KYCVerification(Base):
    __tablename__ = "kyc_verifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    document_type = Column(String, default="Aadhaar / Land Record / GST")
    document_number = Column(String, default="DOC-98234")
    document_url = Column(String, nullable=True)
    status = Column(String, default="PENDING") # 'PENDING', 'VERIFIED', 'REJECTED'
    submitted_at = Column(DateTime, default=datetime.utcnow)


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    message = Column(String, nullable=False)
    type = Column(String, default="INFO") # 'PRICE_ALERT', 'OFFER', 'ORDER', 'LOGISTICS', 'PAYMENT'
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="notifications")
