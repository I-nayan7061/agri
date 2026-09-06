from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    phone = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    role = Column(String, nullable=False) # 'farmer', 'buyer', 'transporter', 'admin', 'fpo'
    village_or_city = Column(String, default="Pune")
    district = Column(String, default="Pune")
    state = Column(String, default="Maharashtra")
    latitude = Column(Float, default=18.5204)
    longitude = Column(Float, default=73.8567)
    preferred_language = Column(String, default="en") # 'en', 'hi', 'mr'
    is_verified = Column(Boolean, default=False)
    bank_account_number = Column(String, nullable=True)
    ifsc_code = Column(String, nullable=True)
    gst_number = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    crops = relationship("Crop", back_populates="farmer", foreign_keys="Crop.farmer_id")
    requirements = relationship("BuyerRequirement", back_populates="buyer", foreign_keys="BuyerRequirement.buyer_id")
    notifications = relationship("Notification", back_populates="user")
    storage_bookings = relationship("StorageBooking", back_populates="user")
    vehicles = relationship("Vehicle", back_populates="transporter")


class Commodity(Base):
    __tablename__ = "commodities"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False) # e.g. "Tomato", "Onion", "Soybean"
    marathi_name = Column(String, index=True, nullable=False) # e.g. "टोमॅटो", "कांदा", "सोयाबीन"
    hindi_name = Column(String, index=True, nullable=False) # e.g. "टमाटर", "प्याज", "सोयाबीन"
    category = Column(String, default="Vegetables") # 'Vegetables', 'Grains', 'Fruits', 'Pulses', 'Oilseeds', 'Spices'
    standard_unit = Column(String, default="quintal") # 'quintal', 'kg'
    icon_slug = Column(String, default="crop")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Market(Base):
    __tablename__ = "markets"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String, unique=True, index=True, nullable=True) # e.g. "MH-PUN-01"
    agmarknet_market_code = Column(String, nullable=True)
    state_code = Column(String, default="MH")
    name = Column(String, index=True, nullable=False) # e.g. "Pune Market Yard (Gultekdi)"
    district = Column(String, index=True, nullable=False) # e.g. "Pune", "Satara", "Nashik"
    taluka = Column(String, default="Central")
    market_type = Column(String, default="APMC_MAIN") # 'APMC_MAIN', 'SUB_MARKET', 'PRIVATE_MANDI'
    address = Column(String, default="")
    contact_phone = Column(String, default="+91 20 2426 0000")
    latitude = Column(Float, default=18.5204)
    longitude = Column(Float, default=73.8567)
    operating_hours = Column(String, default="05:00 AM - 04:00 PM")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    prices = relationship("MarketPrice", back_populates="market")
    price_history = relationship("MarketPriceHistory", back_populates="market")


class MarketPrice(Base):
    __tablename__ = "market_prices"

    id = Column(Integer, primary_key=True, index=True)
    market_id = Column(Integer, ForeignKey("markets.id"), nullable=True)
    commodity_id = Column(Integer, ForeignKey("commodities.id"), nullable=True)
    mandi_name = Column(String, nullable=False)
    district = Column(String, default="Pune")
    state = Column(String, default="Maharashtra")
    crop_name = Column(String, index=True, nullable=False)
    variety = Column(String, default="Standard")
    grade = Column(String, default="FAQ")

    # Dual Unit Prices (Authentic Quintal + Normalized Per Kg)
    min_price = Column(Float, nullable=False) # Per kg (default backward compat)
    max_price = Column(Float, nullable=False) # Per kg
    modal_price = Column(Float, nullable=False) # Per kg
    min_price_quintal = Column(Float, default=0.0)
    max_price_quintal = Column(Float, default=0.0)
    modal_price_quintal = Column(Float, default=0.0)
    min_price_kg = Column(Float, default=0.0)
    max_price_kg = Column(Float, default=0.0)
    modal_price_kg = Column(Float, default=0.0)
    unit = Column(String, default="kg") # 'kg' or 'quintal'

    # Logistics & Volume
    distance_km = Column(Float, default=25.0)
    transport_cost_per_kg = Column(Float, default=2.0)
    arrivals_quintal = Column(Float, default=1240.0)
    arrivals_tonnes = Column(Float, default=124.0)
    arrivals_status = Column(String, default="MEDIUM") # 'HIGH', 'MEDIUM', 'LOW'
    
    # 3-Layer Intelligence Data
    price_trend = Column(String, default="UP") # 'UP', 'DOWN', 'STABLE'
    demand_status = Column(String, default="HIGH") # 'HIGH', 'MEDIUM', 'LOW'
    market_trend = Column(String, default="Rising 📈") # 'Rising 📈', 'Falling 📉', 'Stable ⚖️'
    recommendation_insight = Column(String, default="Good time to liquidate")
    net_profit_advantage_text = Column(String, default="+₹180/qtl compared to nearby mandis")

    # Layer 2: Ground Community Observation
    ground_observation_price_quintal = Column(Float, nullable=True)
    ground_observation_price_kg = Column(Float, nullable=True)
    ground_observation_time = Column(String, nullable=True) # e.g. "Today, 11:42 AM"
    ground_reporter_count = Column(Integer, default=0)
    ground_confidence = Column(Float, default=0.0)

    # Provenance & Freshness
    source_type = Column(String, default="OFFICIAL_MSAMB") # 'OFFICIAL_MSAMB', 'OFFICIAL_AGMARKNET', 'COMMUNITY_FARMER'
    data_source = Column(String, default="MSAMB Centralized Daily System")
    source_reported_at = Column(String, default="Today, 10:15 AM")
    agromitra_fetched_at = Column(DateTime, default=datetime.utcnow)
    freshness_tag = Column(String, default="OFFICIAL_TODAY") # 'OFFICIAL_TODAY', 'OFFICIAL_YESTERDAY', 'LAST_REPORTED'
    last_updated_time = Column(String, default="Today, 10:42 AM")
    date = Column(String, default=datetime.utcnow().strftime("%Y-%m-%d"))
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    market = relationship("Market", back_populates="prices")
    commodity = relationship("Commodity")


class MarketPriceObservation(Base):
    __tablename__ = "market_price_observations"

    id = Column(Integer, primary_key=True, index=True)
    market_id = Column(Integer, ForeignKey("markets.id"), nullable=False)
    commodity_id = Column(Integer, ForeignKey("commodities.id"), nullable=True)
    crop_name = Column(String, index=True, nullable=False)
    variety = Column(String, default="Standard")
    grade = Column(String, default="FAQ")
    arrival_date = Column(String, index=True, nullable=False) # YYYY-MM-DD
    min_price_quintal = Column(Float, nullable=False)
    max_price_quintal = Column(Float, nullable=False)
    modal_price_quintal = Column(Float, nullable=False)
    modal_price_kg = Column(Float, nullable=False)
    min_price_kg = Column(Float, nullable=False)
    max_price_kg = Column(Float, nullable=False)
    arrivals_quintal = Column(Float, default=0.0)
    arrivals_tonnes = Column(Float, default=0.0)
    source_type = Column(String, default="OFFICIAL_MSAMB") # 'OFFICIAL_MSAMB', 'OFFICIAL_AGMARKNET', 'COMMUNITY_FARMER', 'BUYER_TRANSACTION'
    reporter_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    reporter_count = Column(Integer, default=1)
    confidence_score = Column(Float, default=0.95)
    source_reported_at = Column(String, default="") # e.g. "2026-09-07 10:15"
    agromitra_fetched_at = Column(DateTime, default=datetime.utcnow)
    freshness_tag = Column(String, default="OFFICIAL_TODAY")

    market = relationship("Market")
    commodity = relationship("Commodity")


class MarketSyncLog(Base):
    __tablename__ = "market_sync_logs"

    id = Column(Integer, primary_key=True, index=True)
    source_name = Column(String, nullable=False) # 'MSAMB_CENTRAL', 'AGMARKNET'
    status = Column(String, default="SUCCESS") # 'SUCCESS', 'PARTIAL', 'FAILED'
    records_parsed = Column(Integer, default=0)
    records_upserted = Column(Integer, default=0)
    validation_rejected = Column(Integer, default=0)
    error_message = Column(Text, nullable=True)
    duration_seconds = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)


class MarketPriceHistory(Base):
    __tablename__ = "market_price_history"

    id = Column(Integer, primary_key=True, index=True)
    market_id = Column(Integer, ForeignKey("markets.id"), nullable=False)
    crop_name = Column(String, index=True, nullable=False)
    date = Column(String, nullable=False) # YYYY-MM-DD
    modal_price = Column(Float, nullable=False)
    min_price = Column(Float, nullable=False)
    max_price = Column(Float, nullable=False)
    arrivals_quintal = Column(Float, default=1000.0)

    market = relationship("Market", back_populates="price_history")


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


class CropQualityAssessment(Base):
    __tablename__ = "crop_quality_assessments"

    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, ForeignKey("crops.id"), nullable=True)
    crop_name = Column(String, nullable=False)
    certified_grade = Column(String, default="Grade A")
    color_ripeness_pct = Column(Float, default=92.0)
    surface_defect_pct = Column(Float, default=0.8)
    firmness_metric = Column(String, default="Export & Premium Standard")
    optical_confidence = Column(Float, default=94.5)
    created_at = Column(DateTime, default=datetime.utcnow)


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
    delivery_required = Column(Boolean, default=True)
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


class Warehouse(Base):
    __tablename__ = "warehouses"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    district = Column(String, index=True, nullable=False)
    taluka = Column(String, default="Central")
    address = Column(String, default="")
    warehouse_type = Column(String, default="COLD_STORAGE") # 'COLD_STORAGE', 'DRY_WAREHOUSE'
    capacity_mt = Column(Float, default=5000.0)
    available_mt = Column(Float, default=2400.0)
    temperature_range = Column(String, default="2°C - 8°C")
    rate_per_quintal_per_month = Column(Float, default=45.0)
    contact_phone = Column(String, default="+91 98220 12345")
    is_verified = Column(Boolean, default=True)

    bookings = relationship("StorageBooking", back_populates="warehouse")


class StorageBooking(Base):
    __tablename__ = "storage_bookings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    warehouse_id = Column(Integer, ForeignKey("warehouses.id"), nullable=False)
    crop_name = Column(String, nullable=False)
    quantity_quintals = Column(Float, nullable=False)
    start_date = Column(String, default="2026-09-10")
    duration_months = Column(Integer, default=1)
    total_cost = Column(Float, nullable=False)
    status = Column(String, default="CONFIRMED") # 'CONFIRMED', 'STORED', 'RELEASED', 'CANCELLED'
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="storage_bookings")
    warehouse = relationship("Warehouse", back_populates="bookings")


class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(Integer, primary_key=True, index=True)
    transporter_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    vehicle_number = Column(String, nullable=False) # e.g. "MH-12-QW-9988"
    vehicle_type = Column(String, default="Mini Truck (1.5 Ton)")
    capacity_tons = Column(Float, default=1.5)
    rc_verified = Column(Boolean, default=True)
    is_available = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    transporter = relationship("User", back_populates="vehicles")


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
