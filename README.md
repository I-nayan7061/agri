# 🌾 AgroMitraX — AI Agricultural Market Linkage & Transparent Trade

> **Smart India Hackathon (SIH) 2026**
> An AI-powered ecosystem connecting Farmers, Buyers, Transporters, and Administrators with price prediction, transparent escrow payments, AI-assisted quality assessment, multilingual accessibility, and offline resilience.

---

## 🚀 Key Features Implemented (26/26)

### 👨‍🌾 1. Farmer App
* **F1. Registration & Auth:** Mobile OTP simulation, GPS village coordinate capture, trilingual selection (EN, HI, MR).
* **F2. Farmer Dashboard:** Weather advisory alert, live mandi ticker, AI profit banner, active crops summary.
* **F3. Crop Registration with AI Scan:** Multi-step wizard with visual AI quality estimation (*Grade A, 92.4% confidence*).
* **F4. Market Price Discovery:** Real-time multi-mandi rate comparison (Pune vs Mumbai vs Nashik).
* **F5. AI Price Prediction:** Regression forecast (1-Day, 3-Day, 7-Day) + "WAIT 2-3 DAYS / SELL NOW" recommendation.
* **F6. Best Market Net Profit Optimizer:** Automatically calculates `(Mandi Price * Qty) - Freight Cost` to highlight highest net profit market.
* **F7 & F8. AI Buyer Discovery & Matchmaking:** Multi-attribute compatibility scoring (0–100%).
* **F9 & F10. Offers & Counter-Negotiation:** Real-time negotiation drawer with instant counter-offer delivery.
* **F11. Escrow Tracking:** Real-time milestone tracker from Deal Locked ➔ In Transit ➔ Payout Released.

### 🏭 2. Buyer Portal
* **B1–B3. Sourcing Hub & Post Requirements:** Post bulk crop requirements with quality grade and max budget limits.
* **B4–B5. AI Farmer Matchmaker & Direct Offers:** Filter and match registered farmers with 1-click offer dispatch.
* **B6–B7. Order Escrow & OTP Delivery Clearance:** Fund escrow upon deal lock and release payment to farmer & transporter upon OTP verification.

### 🚚 3. Transporter Portal
* **T1–T3. Logistics Pool & Load Board:** Public load board showing nearby farm pickups, cargo weight, and freight fare. Claim loads with 1-click.
* **T4. Multi-Stage Delivery Milestone Tracker:** Update shipment stages (*Pickup ➔ In Transit ➔ Arrived ➔ Delivered*).

### 👨‍💼 4. Admin Control Center
* **A1–A2. Analytics & KYC:** Real-time platform KPI metrics and user verification pipeline.
* **A3–A5. Mandi Rates & Dispute Center:** Adjust daily benchmark rates, price anomaly guard, and dispute oversight.

### 🤖 High-Value AI & Accessibility Differentiators
* **AI Quality Estimation:** Evaluates color ripeness, surface defects, and firmness.
* **AgroMitra Voice Assistant:** Push-to-talk speech assistant in Hindi, Marathi, and English.
* **Multilingual UI:** Instant switching between English, हिंदी, and मराठी.
* **Offline / Low-Network Mode:** Local storage caching and background sync simulation.

---

## 🛠️ Tech Stack

* **Frontend:** React 18, Vite, Lucide Icons, Modern CSS Design System (Emerald & Dark Theme).
* **Backend:** Python 3.12, FastAPI, SQLAlchemy, SQLite/PostgreSQL support, Pydantic.
* **AI/ML:** Python AI regression and multi-factor matching algorithms.

---

## 🏃 How to Run Locally

### Option 1: Quick Launch (Windows)
Double-click `start.bat` in the root directory.

### Option 2: Manual Start

**Backend:**
```bash
cd backend
python main.py
# Running on http://127.0.0.1:8000
```

**Frontend:**
```bash
cd frontend
npm run dev
# Running on http://localhost:5173
```
