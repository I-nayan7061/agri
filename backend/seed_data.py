from database import SessionLocal, engine, Base
import models
from datetime import datetime, timedelta

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Check if markets already exist
    existing_mkt = db.query(models.Market).first()
    if existing_mkt:
        db.close()
        return

    # Clear old legacy data if needed or initialize fresh
    if not db.query(models.User).first():
        # 1. Users
        farmer1 = models.User(
            id=1,
            phone="9876543210",
            name="Ramesh Patil",
            role="farmer",
            village_or_city="Baramati",
            district="Pune",
            state="Maharashtra",
            latitude=18.1528,
            longitude=74.5775,
            preferred_language="mr",
            is_verified=True,
            bank_account_number="HDFC000123456789",
            ifsc_code="HDFC0001234"
        )
        buyer1 = models.User(
            id=2,
            phone="9123456780",
            name="ABC Foods & Retails (Vikram Mehta)",
            role="buyer",
            village_or_city="Vashi, Navi Mumbai",
            district="Thane",
            state="Maharashtra",
            latitude=19.0760,
            longitude=72.9984,
            preferred_language="en",
            is_verified=True,
            gst_number="27AAACA1234A1Z5"
        )
        buyer2 = models.User(
            id=3,
            phone="9123456781",
            name="FreshMart Agrotech",
            role="buyer",
            village_or_city="Kalyan",
            district="Thane",
            state="Maharashtra",
            latitude=19.2403,
            longitude=73.1305,
            preferred_language="hi",
            is_verified=True,
            gst_number="27BBBCB5678B1Z2"
        )
        transporter1 = models.User(
            id=4,
            phone="9888777666",
            name="Sanjay Shinde (Shinde Roadlines)",
            role="transporter",
            village_or_city="Hadapsar, Pune",
            district="Pune",
            state="Maharashtra",
            latitude=18.5089,
            longitude=73.9259,
            preferred_language="mr",
            is_verified=True
        )
        admin1 = models.User(
            id=5,
            phone="9999900000",
            name="AgroMitra Administrator",
            role="admin",
            village_or_city="Pune Central",
            district="Pune",
            state="Maharashtra",
            latitude=18.5204,
            longitude=73.8567,
            preferred_language="en",
            is_verified=True
        )
        fpo1 = models.User(
            id=6,
            phone="9823098230",
            name="Sahyadri Agro Farmers Producer Co.",
            role="fpo",
            village_or_city="Mohol",
            district="Solapur",
            state="Maharashtra",
            latitude=17.8182,
            longitude=75.6486,
            preferred_language="mr",
            is_verified=True
        )
        db.add_all([farmer1, buyer1, buyer2, transporter1, admin1, fpo1])
        db.commit()

        # Vehicles
        v1 = models.Vehicle(id=1, transporter_id=4, vehicle_number="MH-12-AB-5678", vehicle_type="Mini Truck (1.5 Ton)", capacity_tons=1.5, rc_verified=True, is_available=True)
        v2 = models.Vehicle(id=2, transporter_id=4, vehicle_number="MH-14-GH-3344", vehicle_type="Pickup (1.0 Ton)", capacity_tons=1.0, rc_verified=True, is_available=True)
        db.add_all([v1, v2])
        db.commit()

    # 2. Comprehensive Maharashtra Market Directory
    markets_data = [
        # Pune District
        {"id": 1, "code": "MH-PUN-01", "name": "Pune Market Yard (Gultekdi)", "district": "Pune", "taluka": "Haveli", "address": "Market Yard, Gultekdi, Pune 411037", "contact_phone": "+91 20 2426 3123", "market_type": "APMC_MAIN", "lat": 18.4890, "lng": 73.8640},
        {"id": 2, "code": "MH-PUN-02", "name": "Shewalewadi Sub-Market", "district": "Pune", "taluka": "Haveli", "address": "Shewalewadi, Hadapsar-Saswad Rd, Pune", "contact_phone": "+91 20 2699 1045", "market_type": "SUB_MARKET", "lat": 18.4855, "lng": 73.9680},
        {"id": 3, "code": "MH-PUN-03", "name": "Pimpri Market Yard", "district": "Pune", "taluka": "Haveli", "address": "Station Road, Pimpri, Pune 411018", "contact_phone": "+91 20 2742 5511", "market_type": "SUB_MARKET", "lat": 18.6279, "lng": 73.7997},
        {"id": 4, "code": "MH-PUN-04", "name": "Baramati APMC Market", "district": "Pune", "taluka": "Baramati", "address": "Bhigwan Road, Baramati 413102", "contact_phone": "+91 2112 222340", "market_type": "APMC_MAIN", "lat": 18.1528, "lng": 74.5775},
        {"id": 5, "code": "MH-PUN-05", "name": "Junnar APMC Market", "district": "Pune", "taluka": "Junnar", "address": "Alephata-Otur Bypass, Junnar", "contact_phone": "+91 2132 242100", "market_type": "APMC_MAIN", "lat": 19.2083, "lng": 73.8767},
        {"id": 6, "code": "MH-PUN-06", "name": "Manchar APMC Market", "district": "Pune", "taluka": "Ambegaon", "address": "Manchar Bypass, Pune-Nashik Hwy", "contact_phone": "+91 2133 223450", "market_type": "APMC_MAIN", "lat": 19.0069, "lng": 73.9403},
        {"id": 7, "code": "MH-PUN-07", "name": "Indapur Market Yard", "district": "Pune", "taluka": "Indapur", "address": "Akluj Road, Indapur 413106", "contact_phone": "+91 2111 223120", "market_type": "APMC_MAIN", "lat": 18.1158, "lng": 75.0272},

        # Satara District
        {"id": 8, "code": "MH-SAT-01", "name": "Satara Market Yard", "district": "Satara", "taluka": "Satara", "address": "Powai Naka, Satara 415001", "contact_phone": "+91 2162 234120", "market_type": "APMC_MAIN", "lat": 17.6805, "lng": 73.9930},
        {"id": 9, "code": "MH-SAT-02", "name": "Karad APMC Market", "district": "Satara", "taluka": "Karad", "address": "NH-48 Market Yard, Karad 415110", "contact_phone": "+91 2164 220300", "market_type": "APMC_MAIN", "lat": 17.2885, "lng": 74.1840},
        {"id": 10, "code": "MH-SAT-03", "name": "Phaltan Market Yard", "district": "Satara", "taluka": "Phaltan", "address": "Baramati-Phaltan Hwy, Phaltan", "contact_phone": "+91 2166 222150", "market_type": "APMC_MAIN", "lat": 17.9868, "lng": 74.4328},
        {"id": 11, "code": "MH-SAT-04", "name": "Lonand APMC Market (Onion Hub)", "district": "Satara", "taluka": "Khandala", "address": "Nira-Lonand Rd, Lonand", "contact_phone": "+91 2169 225210", "market_type": "APMC_MAIN", "lat": 18.0463, "lng": 74.1887},

        # Nashik District
        {"id": 12, "code": "MH-NAS-01", "name": "Nashik Market Yard (Panchavati)", "district": "Nashik", "taluka": "Nashik", "address": "Panchavati Market Yard, Nashik 422003", "contact_phone": "+91 253 251 2230", "market_type": "APMC_MAIN", "lat": 20.0063, "lng": 73.7903},
        {"id": 13, "code": "MH-NAS-02", "name": "Lasalgaon Market Yard (Asia's Largest Onion Market)", "district": "Nashik", "taluka": "Niphad", "address": "Station Rd, Lasalgaon 422306", "contact_phone": "+91 2550 266220", "market_type": "APMC_MAIN", "lat": 20.1444, "lng": 74.2281},
        {"id": 14, "code": "MH-NAS-03", "name": "Pimpalgaon Baswant Market", "district": "Nashik", "taluka": "Niphad", "address": "NH-3 Agra Highway, Pimpalgaon", "contact_phone": "+91 2550 252110", "market_type": "APMC_MAIN", "lat": 20.1706, "lng": 73.9875},
        {"id": 15, "code": "MH-NAS-04", "name": "Yeola APMC Market", "district": "Nashik", "taluka": "Yeola", "address": "Manmad-Yeola Rd, Yeola 423401", "contact_phone": "+91 2559 267320", "market_type": "APMC_MAIN", "lat": 20.0422, "lng": 74.4883},
        {"id": 16, "code": "MH-NAS-05", "name": "Sinnar Market Yard", "district": "Nashik", "taluka": "Sinnar", "address": "Nashik-Pune Highway, Sinnar", "contact_phone": "+91 2551 220040", "market_type": "APMC_MAIN", "lat": 19.8472, "lng": 74.0019},

        # Ahmednagar District
        {"id": 17, "code": "MH-AHM-01", "name": "Ahmednagar Market Yard", "district": "Ahmednagar", "taluka": "Nagar", "address": "Nepti Sub-Yard, Ahmednagar 414005", "contact_phone": "+91 241 232 4410", "market_type": "APMC_MAIN", "lat": 19.0948, "lng": 74.7480},
        {"id": 18, "code": "MH-AHM-02", "name": "Rahata APMC Market", "district": "Ahmednagar", "taluka": "Rahata", "address": "Shirdi-Rahata Rd, Rahata 423107", "contact_phone": "+91 2423 242200", "market_type": "APMC_MAIN", "lat": 19.7042, "lng": 74.4867},
        {"id": 19, "code": "MH-AHM-03", "name": "Sangamner APMC Market", "district": "Ahmednagar", "taluka": "Sangamner", "address": "Nashik-Pune Hwy, Sangamner", "contact_phone": "+91 2425 225300", "market_type": "APMC_MAIN", "lat": 19.5767, "lng": 74.2070},

        # Solapur District
        {"id": 20, "code": "MH-SOL-01", "name": "Solapur Market Yard", "district": "Solapur", "taluka": "Solapur North", "address": "Siddheshwar Peth, Solapur 413001", "contact_phone": "+91 217 272 5600", "market_type": "APMC_MAIN", "lat": 17.6599, "lng": 75.9064},
        {"id": 21, "code": "MH-SOL-02", "name": "Pandharpur APMC Market", "district": "Solapur", "taluka": "Pandharpur", "address": "Station Road, Pandharpur 413304", "contact_phone": "+91 2186 223400", "market_type": "APMC_MAIN", "lat": 17.6778, "lng": 75.3278},
        {"id": 22, "code": "MH-SOL-03", "name": "Barshi Market Yard", "district": "Solapur", "taluka": "Barshi", "address": "Kurduwadi Road, Barshi 413401", "contact_phone": "+91 2184 222120", "market_type": "APMC_MAIN", "lat": 18.2333, "lng": 75.6833},

        # Kolhapur District
        {"id": 23, "code": "MH-KOL-01", "name": "Kolhapur Market Yard (Shahu Market)", "district": "Kolhapur", "taluka": "Karvir", "address": "Shahu Market Yard, Kolhapur 416005", "contact_phone": "+91 231 265 1400", "market_type": "APMC_MAIN", "lat": 16.7050, "lng": 74.2433},
        {"id": 24, "code": "MH-KOL-02", "name": "Gadhinglaj APMC Market", "district": "Kolhapur", "taluka": "Gadhinglaj", "address": "Kadgaon Rd, Gadhinglaj 416502", "contact_phone": "+91 2327 222350", "market_type": "APMC_MAIN", "lat": 16.2333, "lng": 74.3500},

        # Latur District
        {"id": 25, "code": "MH-LAT-01", "name": "Latur Market Yard (Pulses & Oilseeds Super Hub)", "district": "Latur", "taluka": "Latur", "address": "Main APMC Yard, Latur 413512", "contact_phone": "+91 2382 243200", "market_type": "APMC_MAIN", "lat": 18.4088, "lng": 76.5604},
        {"id": 26, "code": "MH-LAT-02", "name": "Udgir APMC Market", "district": "Latur", "taluka": "Udgir", "address": "Bidar Road, Udgir 413517", "contact_phone": "+91 2385 252100", "market_type": "APMC_MAIN", "lat": 18.3942, "lng": 77.1172},

        # Chhatrapati Sambhajinagar (Aurangabad)
        {"id": 27, "code": "MH-CSN-01", "name": "Jadhavwadi Market Yard (Sambhajinagar)", "district": "Chhatrapati Sambhajinagar", "taluka": "Aurangabad", "address": "Jadhavwadi, Jalgaon Rd, Sambhajinagar", "contact_phone": "+91 240 238 1220", "market_type": "APMC_MAIN", "lat": 19.9015, "lng": 75.3522},

        # Jalgaon District
        {"id": 28, "code": "MH-JAL-01", "name": "Jalgaon Market Yard (Banana & Grains Hub)", "district": "Jalgaon", "taluka": "Jalgaon", "address": "Station Road, Jalgaon 425001", "contact_phone": "+91 257 222 3500", "market_type": "APMC_MAIN", "lat": 21.0077, "lng": 75.5626},

        # Nagpur District
        {"id": 29, "code": "MH-NAG-01", "name": "Nagpur APMC (Kalamna Market Yard)", "district": "Nagpur", "taluka": "Nagpur Urban", "address": "Kalamna, Old Kamptee Rd, Nagpur 440026", "contact_phone": "+91 712 268 0400", "market_type": "APMC_MAIN", "lat": 21.1764, "lng": 79.1415},

        # Amravati District
        {"id": 30, "code": "MH-AMR-01", "name": "Amravati APMC Market", "district": "Amravati", "taluka": "Amravati", "address": "Cotton Market Yard, Amravati 444601", "contact_phone": "+91 721 256 1200", "market_type": "APMC_MAIN", "lat": 20.9374, "lng": 77.7796},

        # Sangli District
        {"id": 31, "code": "MH-SAN-01", "name": "Sangli Market Yard (Turmeric & Jaggery Capital)", "district": "Sangli", "taluka": "Miraj", "address": "Vasant Market Yard, Sangli 416416", "contact_phone": "+91 233 267 1100", "market_type": "APMC_MAIN", "lat": 16.8524, "lng": 74.5815},

        # Mumbai / Navi Mumbai
        {"id": 32, "code": "MH-MUM-01", "name": "Mumbai APMC Central Terminal (Vashi)", "district": "Thane", "taluka": "Navi Mumbai", "address": "Turbhe-Vashi APMC Complex, Navi Mumbai 400703", "contact_phone": "+91 22 2788 8000", "market_type": "APMC_MAIN", "lat": 19.0760, "lng": 73.0033}
    ]

    for m in markets_data:
        mkt = models.Market(
            id=m["id"],
            code=m["code"],
            name=m["name"],
            district=m["district"],
            taluka=m["taluka"],
            address=m["address"],
            contact_phone=m["contact_phone"],
            market_type=m["market_type"],
            latitude=m["lat"],
            longitude=m["lng"]
        )
        db.add(mkt)
    db.commit()

    # 3. Comprehensive Commodity Prices for Markets
    # Crops: Tomato, Onion, Potato, Wheat, Soybean, Cotton, Maize
    sample_price_matrix = [
        # Pune APMC
        {"mkt_id": 1, "mandi": "Pune Market Yard", "dist": "Pune", "crop": "Tomato", "var": "Vaibhav Red", "min": 25.0, "max": 30.0, "modal": 28.0, "arr": 1240.0, "arr_st": "MEDIUM", "trend": "UP", "dem": "HIGH"},
        {"mkt_id": 1, "mandi": "Pune Market Yard", "dist": "Pune", "crop": "Onion", "var": "Nashik Red", "min": 18.0, "max": 23.0, "modal": 21.0, "arr": 3200.0, "arr_st": "HIGH", "trend": "STABLE", "dem": "HIGH"},
        {"mkt_id": 1, "mandi": "Pune Market Yard", "dist": "Pune", "crop": "Potato", "var": "Jyoti Special", "min": 17.0, "max": 22.0, "modal": 19.5, "arr": 1800.0, "arr_st": "MEDIUM", "trend": "STABLE", "dem": "MEDIUM"},
        {"mkt_id": 1, "mandi": "Pune Market Yard", "dist": "Pune", "crop": "Wheat", "var": "Lokwan Sharbati", "min": 29.0, "max": 35.0, "modal": 32.0, "arr": 950.0, "arr_st": "MEDIUM", "trend": "UP", "dem": "HIGH"},
        {"mkt_id": 1, "mandi": "Pune Market Yard", "dist": "Pune", "crop": "Soybean", "var": "JS-335", "min": 42.0, "max": 48.0, "modal": 45.0, "arr": 620.0, "arr_st": "LOW", "trend": "UP", "dem": "HIGH"},

        # Shewalewadi
        {"mkt_id": 2, "mandi": "Shewalewadi Sub-Market", "dist": "Pune", "crop": "Tomato", "var": "Hybrid Local", "min": 24.0, "max": 29.0, "modal": 27.0, "arr": 480.0, "arr_st": "LOW", "trend": "UP", "dem": "MEDIUM"},
        {"mkt_id": 2, "mandi": "Shewalewadi Sub-Market", "dist": "Pune", "crop": "Onion", "var": "Red Onion", "min": 17.5, "max": 22.0, "modal": 20.0, "arr": 850.0, "arr_st": "MEDIUM", "trend": "STABLE", "dem": "MEDIUM"},

        # Baramati APMC
        {"mkt_id": 4, "mandi": "Baramati APMC", "dist": "Pune", "crop": "Tomato", "var": "Vaibhav Red", "min": 24.0, "max": 29.5, "modal": 27.5, "arr": 820.0, "arr_st": "MEDIUM", "trend": "UP", "dem": "HIGH"},
        {"mkt_id": 4, "mandi": "Baramati APMC", "dist": "Pune", "crop": "Wheat", "var": "Lokwan", "min": 28.5, "max": 34.0, "modal": 31.5, "arr": 1100.0, "arr_st": "HIGH", "trend": "STABLE", "dem": "HIGH"},
        {"mkt_id": 4, "mandi": "Baramati APMC", "dist": "Pune", "crop": "Soybean", "var": "Yellow Soy", "min": 43.0, "max": 49.0, "modal": 46.5, "arr": 780.0, "arr_st": "MEDIUM", "trend": "UP", "dem": "HIGH"},

        # Satara Market Yard
        {"mkt_id": 8, "mandi": "Satara Market Yard", "dist": "Satara", "crop": "Tomato", "var": "Local Fresh", "min": 23.5, "max": 28.0, "modal": 26.0, "arr": 640.0, "arr_st": "MEDIUM", "trend": "STABLE", "dem": "MEDIUM"},
        {"mkt_id": 8, "mandi": "Satara Market Yard", "dist": "Satara", "crop": "Onion", "var": "Garva Onion", "min": 18.0, "max": 23.5, "modal": 21.0, "arr": 1200.0, "arr_st": "MEDIUM", "trend": "UP", "dem": "HIGH"},
        {"mkt_id": 8, "mandi": "Satara Market Yard", "dist": "Satara", "crop": "Potato", "var": "Chandramukhi", "min": 16.5, "max": 21.5, "modal": 19.0, "arr": 890.0, "arr_st": "MEDIUM", "trend": "STABLE", "dem": "MEDIUM"},

        # Karad APMC
        {"mkt_id": 9, "mandi": "Karad APMC", "dist": "Satara", "crop": "Tomato", "var": "Hybrid", "min": 24.0, "max": 28.5, "modal": 26.5, "arr": 510.0, "arr_st": "LOW", "trend": "UP", "dem": "MEDIUM"},
        {"mkt_id": 9, "mandi": "Karad APMC", "dist": "Satara", "crop": "Wheat", "var": "Lokwan", "min": 29.0, "max": 34.5, "modal": 32.0, "arr": 820.0, "arr_st": "MEDIUM", "trend": "STABLE", "dem": "HIGH"},

        # Nashik Market Yard
        {"mkt_id": 12, "mandi": "Nashik Market Yard", "dist": "Nashik", "crop": "Tomato", "var": "Panchavati Special", "min": 27.0, "max": 33.0, "modal": 31.0, "arr": 2400.0, "arr_st": "HIGH", "trend": "UP", "dem": "HIGH"},
        {"mkt_id": 12, "mandi": "Nashik Market Yard", "dist": "Nashik", "crop": "Onion", "var": "Pol Onion", "min": 20.0, "max": 26.0, "modal": 23.5, "arr": 4500.0, "arr_st": "HIGH", "trend": "UP", "dem": "HIGH"},

        # Lasalgaon APMC (Mega Onion Hub)
        {"mkt_id": 13, "mandi": "Lasalgaon Market Yard", "dist": "Nashik", "crop": "Onion", "var": "Lasalgaon Grade 1", "min": 21.0, "max": 28.5, "modal": 25.5, "arr": 8500.0, "arr_st": "HIGH", "trend": "UP", "dem": "HIGH"},
        {"mkt_id": 13, "mandi": "Lasalgaon Market Yard", "dist": "Nashik", "crop": "Tomato", "var": "Export Red", "min": 26.0, "max": 31.0, "modal": 29.0, "arr": 1100.0, "arr_st": "MEDIUM", "trend": "UP", "dem": "MEDIUM"},
        {"mkt_id": 13, "mandi": "Lasalgaon Market Yard", "dist": "Nashik", "crop": "Maize", "var": "Yellow Maize", "min": 19.0, "max": 24.0, "modal": 21.5, "arr": 2300.0, "arr_st": "HIGH", "trend": "STABLE", "dem": "HIGH"},

        # Ahmednagar Market Yard
        {"mkt_id": 17, "mandi": "Ahmednagar Market Yard", "dist": "Ahmednagar", "crop": "Onion", "var": "Garva Red", "min": 19.0, "max": 24.5, "modal": 22.0, "arr": 2800.0, "arr_st": "HIGH", "trend": "UP", "dem": "HIGH"},
        {"mkt_id": 17, "mandi": "Ahmednagar Market Yard", "dist": "Ahmednagar", "crop": "Wheat", "var": "Sharbati", "min": 29.5, "max": 36.0, "modal": 33.0, "arr": 1400.0, "arr_st": "MEDIUM", "trend": "UP", "dem": "HIGH"},

        # Solapur Market Yard
        {"mkt_id": 20, "mandi": "Solapur Market Yard", "dist": "Solapur", "crop": "Onion", "var": "Red Onion", "min": 18.5, "max": 24.0, "modal": 21.5, "arr": 3100.0, "arr_st": "HIGH", "trend": "UP", "dem": "HIGH"},
        {"mkt_id": 20, "mandi": "Solapur Market Yard", "dist": "Solapur", "crop": "Pomegranate", "var": "Bhagwa Special", "min": 75.0, "max": 120.0, "modal": 95.0, "arr": 950.0, "arr_st": "MEDIUM", "trend": "UP", "dem": "HIGH"},

        # Kolhapur Market Yard
        {"mkt_id": 23, "mandi": "Kolhapur Market Yard", "dist": "Kolhapur", "crop": "Tomato", "var": "Kolhapuri Red", "min": 24.0, "max": 29.0, "modal": 26.5, "arr": 850.0, "arr_st": "MEDIUM", "trend": "STABLE", "dem": "MEDIUM"},
        {"mkt_id": 23, "mandi": "Kolhapur Market Yard", "dist": "Kolhapur", "crop": "Soybean", "var": "Yellow Soy", "min": 43.5, "max": 49.5, "modal": 47.0, "arr": 1200.0, "arr_st": "HIGH", "trend": "UP", "dem": "HIGH"},

        # Latur Market Yard (Super Mandi for Pulses & Soybean)
        {"mkt_id": 25, "mandi": "Latur Market Yard", "dist": "Latur", "crop": "Soybean", "var": "Grade A Export Mill", "min": 45.0, "max": 52.5, "modal": 49.0, "arr": 5400.0, "arr_st": "HIGH", "trend": "UP", "dem": "HIGH"},
        {"mkt_id": 25, "mandi": "Latur Market Yard", "dist": "Latur", "crop": "Gram", "var": "Desi Chana", "min": 52.0, "max": 60.0, "modal": 56.0, "arr": 2800.0, "arr_st": "HIGH", "trend": "UP", "dem": "HIGH"},

        # Sambhajinagar
        {"mkt_id": 27, "mandi": "Jadhavwadi Market Yard", "dist": "Chhatrapati Sambhajinagar", "crop": "Cotton", "var": "BT Medium Staple", "min": 67.0, "max": 76.0, "modal": 72.0, "arr": 1600.0, "arr_st": "MEDIUM", "trend": "STABLE", "dem": "HIGH"},
        {"mkt_id": 27, "mandi": "Jadhavwadi Market Yard", "dist": "Chhatrapati Sambhajinagar", "crop": "Onion", "var": "Kharif Red", "min": 18.0, "max": 23.0, "modal": 20.5, "arr": 2200.0, "arr_st": "HIGH", "trend": "STABLE", "dem": "MEDIUM"},

        # Nagpur Kalamna APMC
        {"mkt_id": 29, "mandi": "Nagpur APMC (Kalamna)", "dist": "Nagpur", "crop": "Soybean", "var": "Standard Mill", "min": 44.5, "max": 51.0, "modal": 48.0, "arr": 3200.0, "arr_st": "HIGH", "trend": "UP", "dem": "HIGH"},
        {"mkt_id": 29, "mandi": "Nagpur APMC (Kalamna)", "dist": "Nagpur", "crop": "Cotton", "var": "Long Staple Vidarbha", "min": 69.0, "max": 79.0, "modal": 75.0, "arr": 2100.0, "arr_st": "HIGH", "trend": "UP", "dem": "HIGH"},

        # Mumbai APMC Vashi
        {"mkt_id": 32, "mandi": "Mumbai APMC (Vashi)", "dist": "Thane", "crop": "Tomato", "var": "Premium Retail", "min": 28.0, "max": 35.0, "modal": 33.0, "arr": 4200.0, "arr_st": "HIGH", "trend": "UP", "dem": "HIGH"},
        {"mkt_id": 32, "mandi": "Mumbai APMC (Vashi)", "dist": "Thane", "crop": "Onion", "var": "Nashik Special", "min": 22.0, "max": 28.0, "modal": 26.0, "arr": 6800.0, "arr_st": "HIGH", "trend": "UP", "dem": "HIGH"},
        {"mkt_id": 32, "mandi": "Mumbai APMC (Vashi)", "dist": "Thane", "crop": "Potato", "var": "Jyoti Grade A", "min": 20.0, "max": 26.0, "modal": 23.5, "arr": 4100.0, "arr_st": "HIGH", "trend": "UP", "dem": "HIGH"}
    ]

    for p in sample_price_matrix:
        mp = models.MarketPrice(
            market_id=p["mkt_id"],
            mandi_name=p["mandi"],
            district=p["dist"],
            crop_name=p["crop"],
            variety=p["var"],
            min_price=p["min"],
            max_price=p["max"],
            modal_price=p["modal"],
            unit="kg",
            arrivals_quintal=p["arr"],
            arrivals_status=p["arr_st"],
            price_trend=p["trend"],
            demand_status=p["dem"],
            data_source="Agmarknet / MSAMB Official",
            last_updated_time="Today, 10:42 AM",
            date=datetime.utcnow().strftime("%Y-%m-%d")
        )
        db.add(mp)
    db.commit()

    # 4. Seed 30-Day Historical Price Points for Key Mandis
    # (Pune Market Yard Tomato & Onion, Lasalgaon Onion, Mumbai APMC Tomato)
    today = datetime.utcnow()
    key_history_configs = [
        {"mkt_id": 1, "crop": "Tomato", "base": 28.0, "vol": 1200},
        {"mkt_id": 1, "crop": "Onion", "base": 21.0, "vol": 3100},
        {"mkt_id": 13, "crop": "Onion", "base": 25.5, "vol": 8000},
        {"mkt_id": 12, "crop": "Tomato", "base": 31.0, "vol": 2200},
        {"mkt_id": 32, "crop": "Tomato", "base": 33.0, "vol": 4000},
        {"mkt_id": 25, "crop": "Soybean", "base": 49.0, "vol": 5000}
    ]

    for cfg in key_history_configs:
        for i in range(30, -1, -1):
            day_dt = today - timedelta(days=i)
            day_str = day_dt.strftime("%Y-%m-%d")
            # smooth upward trend with slight variance
            factor = 0.88 + (0.12 * (30 - i) / 30.0) + (0.02 * ((i % 5) - 2))
            modal = round(cfg["base"] * factor, 1)
            min_p = round(modal * 0.90, 1)
            max_p = round(modal * 1.12, 1)
            arr = round(cfg["vol"] * (0.85 + (0.3 * (i % 7) / 7)), 0)

            hist = models.MarketPriceHistory(
                market_id=cfg["mkt_id"],
                crop_name=cfg["crop"],
                date=day_str,
                modal_price=modal,
                min_price=min_p,
                max_price=max_p,
                arrivals_quintal=arr
            )
            db.add(hist)
    db.commit()

    # 5. Warehouses and Cold Storages
    wh_data = [
        {"id": 1, "name": "Pune Agri Cold Chain & Storage Hub", "district": "Pune", "taluka": "Haveli", "address": "Gate 4, Market Yard, Gultekdi, Pune", "type": "COLD_STORAGE", "cap": 6000.0, "avail": 2800.0, "temp": "2°C - 6°C", "rate": 45.0, "phone": "+91 20 2426 8890"},
        {"id": 2, "name": "Baramati Mega Agro Warehouse", "district": "Pune", "taluka": "Baramati", "address": "MIDC Phase 2, Baramati, Pune", "type": "DRY_WAREHOUSE", "cap": 12000.0, "avail": 5400.0, "temp": "Ventilated Ambient", "rate": 28.0, "phone": "+91 2112 245000"},
        {"id": 3, "name": "Lasalgaon Controlled Atmosphere Onion Storage", "district": "Nashik", "taluka": "Niphad", "address": "Near Railway Siding, Lasalgaon", "type": "COLD_STORAGE", "cap": 15000.0, "avail": 4200.0, "temp": "1°C - 3°C", "rate": 40.0, "phone": "+91 2550 268100"},
        {"id": 4, "name": "Vashi Terminal Cold Logistics Facility", "district": "Thane", "taluka": "Navi Mumbai", "address": "Sector 19, Turbhe-Vashi APMC, Navi Mumbai", "type": "COLD_STORAGE", "cap": 8000.0, "avail": 1900.0, "temp": "-2°C - 4°C", "rate": 55.0, "phone": "+91 22 2789 4400"},
        {"id": 5, "name": "Latur Modern Pulse & Grain Silos", "district": "Latur", "taluka": "Latur", "address": "Harangul Road, MIDC Latur", "type": "DRY_WAREHOUSE", "cap": 20000.0, "avail": 8500.0, "temp": "Moisture Controlled", "rate": 25.0, "phone": "+91 2382 229100"}
    ]
    for w in wh_data:
        wh = models.Warehouse(
            id=w["id"],
            name=w["name"],
            district=w["district"],
            taluka=w["taluka"],
            address=w["address"],
            warehouse_type=w["type"],
            capacity_mt=w["cap"],
            available_mt=w["avail"],
            temperature_range=w["temp"],
            rate_per_quintal_per_month=w["rate"],
            contact_phone=w["phone"],
            is_verified=True
        )
        db.add(wh)
    db.commit()

    # 6. Crops for Farmer Ramesh Patil
    crop1 = models.Crop(
        id=1,
        farmer_id=1,
        name="Tomato",
        variety="Vaibhav Red",
        quantity_kg=500.0,
        quality_grade="Grade A",
        quality_confidence=0.94,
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
        quality_confidence=0.95,
        expected_price_per_kg=22.0,
        harvest_date="2026-09-18",
        location="Baramati Farm, Pune",
        status="AVAILABLE"
    )
    crop3 = models.Crop(
        id=3,
        farmer_id=1,
        name="Soybean",
        variety="JS-335",
        quantity_kg=2500.0,
        quality_grade="Grade A",
        quality_confidence=0.92,
        expected_price_per_kg=48.0,
        harvest_date="2026-09-22",
        location="Baramati Farm, Pune",
        status="AVAILABLE"
    )
    db.add_all([crop1, crop2, crop3])
    db.commit()

    # 7. Buyer Requirements
    req1 = models.BuyerRequirement(
        id=1,
        buyer_id=2,
        crop_name="Tomato",
        quantity_kg=2000.0,
        quality_grade="Grade A",
        max_price_per_kg=32.0,
        deadline_date="2026-09-18",
        delivery_location="Vashi APMC Central Hub, Mumbai",
        delivery_required=True,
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
        delivery_required=True,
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
        delivery_required=True,
        status="ACTIVE"
    )
    db.add_all([req1, req2, req3])
    db.commit()

    # 8. Sample Offers & Negotiations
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
        status="COUNTERED",
        last_action_by="farmer",
        negotiation_history=[
            {"sender": "buyer", "price": 28.0, "timestamp": "2026-09-04 11:30", "note": "Initial offer for 500 KG Grade A Tomatoes at ₹28/kg"},
            {"sender": "farmer", "price": 30.0, "timestamp": "2026-09-04 14:15", "note": "Counter-offer: Premium harvest, firm rate ₹30/kg"}
        ]
    )
    db.add(offer1)
    db.commit()

    # 9. Order & Logistics Tracking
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

    # 10. Sample Storage Booking
    sb1 = models.StorageBooking(
        id=1,
        user_id=1,
        warehouse_id=1,
        crop_name="Tomato",
        quantity_quintals=15.0,
        start_date="2026-09-05",
        duration_months=1,
        total_cost=675.0,
        status="CONFIRMED"
    )
    db.add(sb1)
    db.commit()

    # 11. Notifications
    n1 = models.Notification(
        user_id=1,
        title="🔔 Market Price Alert: Tomato",
        message="Tomato prices increased by +8% in Mumbai APMC today. Current modal: ₹33/KG.",
        type="PRICE_ALERT"
    )
    n2 = models.Notification(
        user_id=1,
        title="🤝 Buyer Counter-Offer Notice",
        message="ABC Foods reviewed your counter-offer for 500 KG Tomato at ₹30/KG.",
        type="OFFER"
    )
    db.add_all([n1, n2])
    db.commit()

    db.close()

if __name__ == "__main__":
    seed_database()
    print("Maharashtra Market Directory and comprehensive database seeded successfully!")
