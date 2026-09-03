from database import SessionLocal, engine, Base
import models
from datetime import datetime

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Check if data already exists
    if db.query(models.User).first():
        db.close()
        return

    # 1. Create Default Users (Farmer, Buyer, Transporter, Admin)
    farmer1 = models.User(
        id=1,
        phone="9876543210",
        name="Ramesh Patil",
        role="farmer",
        village_or_city="Baramati, Pune",
        state="Maharashtra",
        latitude=18.1528,
        longitude=74.5775,
        preferred_language="mr",
        is_verified=True
    )
    buyer1 = models.User(
        id=2,
        phone="9123456780",
        name="ABC Foods & Retails (Vikram Mehta)",
        role="buyer",
        village_or_city="Vashi, Navi Mumbai",
        state="Maharashtra",
        latitude=19.0760,
        longitude=72.9984,
        preferred_language="en",
        is_verified=True
    )
    buyer2 = models.User(
        id=3,
        phone="9123456781",
        name="FreshMart Agrotech",
        role="buyer",
        village_or_city="Kalyan, Thane",
        state="Maharashtra",
        latitude=19.2403,
        longitude=73.1305,
        preferred_language="hi",
        is_verified=True
    )
    transporter1 = models.User(
        id=4,
        phone="9888777666",
        name="Sanjay Shinde (Shinde Roadlines)",
        role="transporter",
        village_or_city="Hadapsar, Pune",
        state="Maharashtra",
        latitude=18.5089,
        longitude=73.9259,
        preferred_language="mr",
        is_verified=True
    )
    admin1 = models.User(
        id=5,
        phone="9999900000",
        name="AgroMitra Super Admin",
        role="admin",
        village_or_city="Pune Central",
        state="Maharashtra",
        latitude=18.5204,
        longitude=73.8567,
        preferred_language="en",
        is_verified=True
    )

    db.add_all([farmer1, buyer1, buyer2, transporter1, admin1])
    db.commit()

    # 2. Add Crops for Farmer
    crop1 = models.Crop(
        id=1,
        farmer_id=1,
        name="Tomato",
        variety="Vaibhav Red",
        quantity_kg=500.0,
        quality_grade="Grade A",
        quality_confidence=0.92,
        expected_price_per_kg=30.0,
        harvest_date="2026-09-15",
        location="Baramati Farm, Pune",
        status="AVAILABLE"
    )
    crop2 = models.Crop(
        id=2,
        farmer_id=1,
        name="Onion",
        variety="Nashik Red",
        quantity_kg=1200.0,
        quality_grade="Grade A",
        quality_confidence=0.94,
        expected_price_per_kg=22.0,
        harvest_date="2026-09-18",
        location="Baramati Farm, Pune",
        status="AVAILABLE"
    )
    db.add_all([crop1, crop2])
    db.commit()

    # 3. Add Buyer Requirements
    req1 = models.BuyerRequirement(
        id=1,
        buyer_id=2,
        crop_name="Tomato",
        quantity_kg=2000.0,
        quality_grade="Grade A",
        max_price_per_kg=32.0,
        deadline_date="2026-09-18",
        delivery_location="Vashi APMC Central Hub, Mumbai",
        status="ACTIVE"
    )
    req2 = models.BuyerRequirement(
        id=2,
        buyer_id=3,
        crop_name="Tomato",
        quantity_kg=1000.0,
        quality_grade="Grade A",
        max_price_per_kg=30.0,
        deadline_date="2026-09-20",
        delivery_location="Kalyan Cold Storage, Thane",
        status="ACTIVE"
    )
    req3 = models.BuyerRequirement(
        id=3,
        buyer_id=2,
        crop_name="Onion",
        quantity_kg=5000.0,
        quality_grade="Grade A",
        max_price_per_kg=25.0,
        deadline_date="2026-09-22",
        delivery_location="Vashi APMC Central Hub, Mumbai",
        status="ACTIVE"
    )
    db.add_all([req1, req2, req3])
    db.commit()

    # 4. Add Sample Offers
    offer1 = models.Offer(
        id=1,
        requirement_id=1,
        crop_id=1,
        buyer_id=2,
        farmer_id=1,
        proposed_price_per_kg=30.0,
        quantity_kg=500.0,
        total_amount=15000.0,
        pickup_location="Baramati Farm, Pune",
        delivery_location="Vashi APMC Hub, Mumbai",
        status="PENDING",
        last_action_by="buyer",
        negotiation_history=[
            {"sender": "buyer", "price": 30.0, "timestamp": "2026-09-03 14:30", "note": "Initial offer for 500 KG Grade A Tomatoes"}
        ]
    )
    db.add(offer1)
    db.commit()

    # 5. Add Mandi Market Prices
    mandi_prices = [
        models.MarketPrice(mandi_name="Pune APMC", crop_name="Tomato", min_price=25.0, max_price=30.0, modal_price=28.0, distance_km=25.0, transport_cost_per_kg=2.0, price_trend="UP"),
        models.MarketPrice(mandi_name="Mumbai APMC (Vashi)", crop_name="Tomato", min_price=27.0, max_price=34.0, modal_price=32.0, distance_km=140.0, transport_cost_per_kg=5.0, price_trend="UP"),
        models.MarketPrice(mandi_name="Nashik Mandi", crop_name="Tomato", min_price=24.0, max_price=29.0, modal_price=27.0, distance_km=190.0, transport_cost_per_kg=5.6, price_trend="DOWN"),
        models.MarketPrice(mandi_name="Lasalgaon Mandi", crop_name="Onion", min_price=18.0, max_price=24.0, modal_price=22.0, distance_km=180.0, transport_cost_per_kg=4.8, price_trend="UP"),
        models.MarketPrice(mandi_name="Pune APMC", crop_name="Onion", min_price=17.0, max_price=22.0, modal_price=20.0, distance_km=25.0, transport_cost_per_kg=1.8, price_trend="STABLE"),
        models.MarketPrice(mandi_name="Mumbai APMC", crop_name="Onion", min_price=20.0, max_price=27.0, modal_price=25.0, distance_km=140.0, transport_cost_per_kg=4.6, price_trend="UP"),
        models.MarketPrice(mandi_name="Pune APMC", crop_name="Potato", min_price=16.0, max_price=21.0, modal_price=19.0, distance_km=25.0, transport_cost_per_kg=1.9, price_trend="STABLE"),
        models.MarketPrice(mandi_name="Mumbai APMC", crop_name="Potato", min_price=18.0, max_price=25.0, modal_price=23.0, distance_km=140.0, transport_cost_per_kg=4.8, price_trend="UP"),
    ]
    db.add_all(mandi_prices)
    db.commit()

    # 6. Sample Initial Order (for tracking showcase)
    order1 = models.Order(
        id=1024,
        offer_id=1,
        crop_id=1,
        farmer_id=1,
        buyer_id=2,
        transporter_id=4,
        crop_name="Tomato",
        quantity_kg=500.0,
        crop_price_per_kg=30.0,
        crop_total_amount=15000.0,
        transport_fee=1200.0,
        total_order_amount=16200.0,
        escrow_status="DEPOSITED",
        order_status="IN_TRANSIT",
        delivery_otp="4829"
    )
    db.add(order1)
    db.commit()

    trip1 = models.LogisticsTrip(
        id=1,
        order_id=1024,
        transporter_id=4,
        vehicle_number="MH-12-AB-5678",
        vehicle_type="Mini Truck (1.5 Ton)",
        pickup_address="Baramati Farm, Pune",
        drop_address="Vashi APMC Central Hub, Mumbai",
        distance_km=140.0,
        freight_fare=1200.0,
        current_status="IN_TRANSIT",
        live_lat=18.7500,
        live_lng=73.4000
    )
    db.add(trip1)
    db.commit()

    # 7. Notifications & KYC
    n1 = models.Notification(
        user_id=1,
        title="🔔 Price Alert: Tomato",
        message="Tomato prices increased by 8% in Mumbai APMC today. Current modal: ₹32/KG.",
        type="PRICE_ALERT"
    )
    n2 = models.Notification(
        user_id=1,
        title="🤝 New Offer Received",
        message="ABC Foods sent an offer for 500 KG Tomato at ₹30/KG (Total: ₹15,000).",
        type="OFFER"
    )
    db.add_all([n1, n2])
    db.commit()

    db.close()

if __name__ == "__main__":
    seed_database()
    print("Database seeded successfully!")
