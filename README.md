# 🌾 AgroMitraX — AI Agricultural Market Linkage & Transparent Trade Platform

[![FastAPI](https://img.shields.io/badge/FastAPI-0.109.0-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.3.1-61DAFB.svg?logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.2-646CFF.svg?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB.svg?logo=python&logoColor=white)](https://python.org)
[![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0.25-D71F00.svg?logo=sqlalchemy&logoColor=white)](https://www.sqlalchemy.org/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> **Smart India Hackathon (SIH) 2026**  
> An end-to-end, AI-powered agricultural ecosystem connecting **Farmers**, **Institutional Buyers**, **Transporters**, and **Administrators**. AgroMitraX eliminates middlemen exploitation through multi-mandi price discovery, automated profit optimization, real-time counter-negotiations, milestone-locked escrow payments, computer vision crop quality grading, trilingual voice assistance, and offline resilience.

---

## 📑 Table of Contents

1. [Problem Statement & Solution](#-problem-statement--solution)
2. [High-Level Architecture](#-high-level-architecture)
3. [Key Stakeholders & Feature Modules](#-key-stakeholders--feature-modules)
   - [1. Farmer Portal](#1-farmer-portal)
   - [2. Buyer / Institutional Sourcing Portal](#2-buyer--institutional-sourcing-portal)
   - [3. Transporter & Logistics Portal](#3-transporter--logistics-portal)
   - [4. Admin Control Center](#4-admin-control-center)
4. [AI / ML Core Engine](#-aiml-core-engine)
5. [Inclusivity & Rural Accessibility](#-inclusivity--rural-accessibility)
6. [Complete Database Schema](#-complete-database-schema)
7. [API Documentation & Endpoints](#-api-documentation--endpoints)
8. [Directory Structure](#-directory-structure)
9. [Pre-Seeded Demo Accounts](#-pre-seeded-demo-accounts)
10. [Local Development Setup](#-local-development-setup)
11. [Production Deployment](#-production-deployment)

---

## 🎯 Problem Statement & Solution

### The Challenge in Indian Agriculture
- **Price Asymmetry & Middlemen:** Farmers receive only a fraction of the consumer price due to non-transparent multi-layered commission agents (*arhtiyas*).
- **Sub-Optimal Market Selection:** Farmers sell in nearest mandis unaware that neighboring markets may offer 20–40% higher net margins even after factoring in transport costs.
- **Payment Insecurity:** Delayed settlements and default risks on informal credit.
- **Subjective Quality Assessment:** Manual visual inspections lead to arbitrary grading deductions.
- **Language & Digital Illiteracy Barriers:** Complex enterprise apps exclude rural vernacular users.

### The AgroMitraX Solution
- **Transparent Multi-Mandi Comparison:** Live modal, min, and max rates from major APMCs (Pune, Mumbai, Nashik, Lasalgaon, Solapur, Latur, Akola).
- **AI Net-Profit Optimizer:** Automatically calculates `(Mandi Modal Price × Quantity) − Freight Transport Cost` to pinpoint the highest net revenue destination.
- **Milestone Escrow Architecture:** Funds deposited by buyers prior to shipment dispatch and released to the farmer and transporter strictly upon digital OTP verification.
- **Computer Vision Quality Grading:** Edge and RGB pixel analysis classifies crops into standard export/processing grades with quantifiable confidence metrics.
- **Trilingual Voice Assistant:** Speech-to-text and text-to-speech assistant supporting **English**, **Hindi (हिंदी)**, and **Marathi (मराठी)**.

---

## 🏛️ High-Level Architecture

```
                    ┌────────────────────────────────────────────────────────┐
                    │               AgroMitraX Web Frontend                  │
                    │         (React 18 + Vite + Modern Emerald UI)          │
                    └───────┬───────────────────┬───────────────────┬────────┘
                            │                   │                   │
                  Vernacular Speech         REST API          Offline Sync
                   (Web Speech API)       (Axios Client)     (LocalStorage)
                            │                   │                   │
                            ▼                   ▼                   ▼
    ┌────────────────────────────────────────────────────────────────────────┐
    │                      FastAPI Central Application                       │
    ├───────────────────┬───────────────────┬────────────────────────────────┤
    │  Routers          │  Core AI Engine   │  Data Access Layer             │
    │  • /api/auth      │  • CV Grading     │  • SQLAlchemy ORM              │
    │  • /api/farmer    │  • Price Predict  │  • Connection Pooling          │
    │  • /api/buyer     │  • Net Optimizer  │  • Pydantic Schemas            │
    │  • /api/transport │  • Buyer Match    │                                │
    │  • /api/orders    │  • Demand Surge   │                                │
    │  • /api/market    │  • NLP Voice      │                                │
    │  • /api/admin     │                   │                                │
    └───────────────────┴─────────┬─────────┴────────────────────────────────┘
                                  │
                                  ▼
    ┌────────────────────────────────────────────────────────────────────────┐
    │                       Database Layer (ACID)                            │
    │            SQLite (Development) / PostgreSQL (Production)              │
    └────────────────────────────────────────────────────────────────────────┘
```

---

## 👥 Key Stakeholders & Feature Modules

### 1. Farmer Portal
* **Mobile OTP Authentication:** Easy passwordless sign-in with phone number verification and GPS coordinate mapping.
* **Live Mandi Ticker & Weather Alerts:** Displays current market rates and localized agricultural weather advisories.
* **Crop Registration with AI Quality Scanner:**
  - Multi-step registration wizard (crop name, variety, quantity, expected price, harvest date).
  - Upload crop photos for instant Computer Vision grading (*Grade A, Grade B, Grade C*) with pixel telemetry (color ripeness %, surface defect %, firmness).
* **AI Price Prediction & Selling Advice:**
  - Multivariate regression forecasts price trends for **1-Day**, **3-Day**, and **7-Day** horizons.
  - Actionable recommendation badges: **"WAIT 2-3 DAYS"** (expected price surge) or **"SELL NOW"** (peak liquidity).
* **Best Market Net Profit Optimizer:**
  - Evaluates all regional mandis against distance and truck freight rates.
  - Highlights the single most profitable mandi and displays the exact extra profit in rupees.
* **AI Buyer Discovery & Matchmaking:**
  - Ranks active institutional buyer requirements with dynamic match percentages (0–100%).
* **Interactive Counter-Negotiation Drawer:**
  - View buyer offers, accept deals, or send counter-offers with real-time negotiation audit logs.
* **Order Escrow Tracking:**
  - Real-time milestone tracker (*Deal Locked ➔ Transporter Assigned ➔ In Transit ➔ Delivered ➔ Payout Released*).

---

### 2. Buyer / Institutional Sourcing Portal
* **Post Bulk Requirements:** Define commodity specifications, quantity in kilograms/tons, target quality grade, ceiling price (₹/KG), and warehouse delivery location.
* **Smart Farmer Sourcing:** Browse registered farmers sorted by AI match compatibility score, proximity, and verified quality grades.
* **1-Click Direct Offers:** Dispatch formal trade offers directly to selected farmers.
* **Counter-Offer Resolution:** Review farmer counters and lock contracts with a single click.
* **Escrow Settlement & Delivery Verification:**
  - Deposit order total plus logistics fee into secure platform escrow upon deal confirmation.
  - Inspect shipment transit and verify delivery via recipient OTP to trigger automatic payout release.

---

### 3. Transporter & Logistics Portal
* **Public Farm-to-Market Load Board:**
  - Displays available transport jobs with origin farm cluster, drop-off terminal, cargo weight, and guaranteed freight fare.
* **1-Click Load Claim:** Claim shipments instantly to assign registered vehicle details (Mini Truck, 1.5–5 Ton).
* **Live Trip Status Progression:**
  - Update shipment stages: `ASSIGNED` ➔ `PICKUP_DONE` ➔ `IN_TRANSIT` ➔ `ARRIVED` ➔ `DELIVERED`.
* **Cryptographic Delivery Verification:**
  - Delivery can only be marked completed when the transporter enters the recipient's secret Delivery OTP, ensuring zero disputed deliveries and immediate freight fee release.

---

### 4. Admin Control Center
* **Live Executive KPI Dashboard:**
  - Real-time metrics: Gross Merchandise Value (GMV), Active Trade Volume, Total Verified Farmers, Active Transporters, and Pending Disputes.
* **KYC & Identity Verification Pipeline:**
  - Review submitted government identification (Aadhaar cards, Land Revenue 7/12 Records, GST certificates) with 1-click approve/reject actions.
* **Mandi Rate Management & Anomaly Guard:**
  - Adjust APMC benchmark prices and set guardrails against sudden market price manipulation.
* **Dispute Resolution Desk:**
  - Review contested orders with photographic evidence, reason notes, and escrow balance controls (Refund to Buyer vs Release to Farmer).

---

## 🤖 AI/ML Core Engine

The intelligence layer is located in [`backend/ai_engine.py`](file:///c:/Users/solan/OneDrive/Desktop/AgroMitraX/backend/ai_engine.py):

| Module | Algorithm / Technique | Function / Outcome |
| :--- | :--- | :--- |
| **AI-1: Price Prediction** | Multivariate trend regression incorporating APMC historical indices, seasonal cycles, and supply volume. | Produces 1-Day, 3-Day, and 7-Day price forecasts with upper/lower confidence bounds. |
| **AI-2: Best Time to Sell** | Supply-demand elasticity and projected arrival analysis. | Yields binary recommendation: `WAIT 2-3 DAYS` vs `SELL NOW` with expected margin gain percentage. |
| **AI-3: Net Profit Optimizer** | `Net = (Modal Price × Qty) - [Base Fare + (Distance × Rate/KM)]` | Highlights the single mandi maximizing net income after logistics deductions. |
| **AI-4: Buyer Matchmaking** | Weighted multi-factor vector score: `Score = 0.25(Crop) + 0.20(Quality) + 0.15(Quantity) + 0.20(Price) + 0.10(Distance) + 0.10(Reliability)` | Evaluates compatibility (0–100%) between farmer harvest and buyer requirements. |
| **AI-5: Computer Vision Quality Scanner** | Pillow & NumPy pixel analysis: RGB histogram extraction, color variance, and Laplacian edge sharpness. | Detects ripeness %, surface blemishes %, texture indices, and classifies Grade A/B/C. |
| **AI-6: Demand & Supply Deficit Forecasting** | Seasonal institutional procurement pressure and arrival volume telemetry. | Calculates 7-day demand index curve, supply deficit %, and active buyer count. |
| **AI-7: Natural Language Voice Assistant** | Multi-dialect keyword intent parsing and phonetic mapping for English, Hindi, and Marathi. | Interprets queries like *"टमाटर का आज का भाव क्या है?"* and delivers spoken responses. |

---

## 🌐 Inclusivity & Rural Accessibility

### 🗣️ AgroMitra Trilingual Voice Assistant
Integrated push-to-talk speech modal accessible anywhere on the platform:
- **Speech Recognition:** Web Speech API captures voice input directly in rural fields.
- **Supported Dialects:** English, Hindi (`hi-IN`), and Marathi (`mr-IN`).
- **Text-to-Speech:** Generates native spoken voice responses so non-literate farmers can hear mandi rates and AI advice.

### 🌍 Trilingual Localization
1-click language switcher across the entire interface (defined in [`frontend/src/translations.js`](file:///c:/Users/solan/OneDrive/Desktop/AgroMitraX/frontend/src/translations.js)):
- **English** (Default)
- **हिंदी (Hindi)**
- **मराठी (Marathi)**

### 📶 Offline / Low-Connectivity Resilience
- Automatic LocalStorage caching for recent mandi prices, active crops, and user sessions.
- In offline scenarios, the frontend gracefully serves cached data with simulated background sync indicators.

---

## 🗄️ Complete Database Schema

Defined in [`backend/models.py`](file:///c:/Users/solan/OneDrive/Desktop/AgroMitraX/backend/models.py):

```mermaid
erDiagram
    USER ||--o{ CROP : registers
    USER ||--o{ BUYER_REQUIREMENT : posts
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ KYC_VERIFICATION : submits
    CROP ||--o{ OFFER : receives
    BUYER_REQUIREMENT ||--o{ OFFER : targets
    OFFER ||--o| ORDER : creates
    ORDER ||--o| LOGISTICS_TRIP : assigns
    ORDER ||--o{ DISPUTE : contains

    USER {
        int id PK
        string phone UK
        string name
        string role "farmer | buyer | transporter | admin"
        string village_or_city
        float latitude
        float longitude
        string preferred_language
        boolean is_verified
    }
    CROP {
        int id PK
        int farmer_id FK
        string name
        string variety
        float quantity_kg
        string quality_grade
        float quality_confidence
        float expected_price_per_kg
        string status "AVAILABLE | DEAL_IN_PROGRESS | SOLD"
    }
    BUYER_REQUIREMENT {
        int id PK
        int buyer_id FK
        string crop_name
        float quantity_kg
        string quality_grade
        float max_price_per_kg
        string delivery_location
        string status "ACTIVE | FULFILLED"
    }
    OFFER {
        int id PK
        int requirement_id FK
        int crop_id FK
        int buyer_id FK
        int farmer_id FK
        float proposed_price_per_kg
        float quantity_kg
        float total_amount
        string status "PENDING | COUNTERED | ACCEPTED | REJECTED"
        json negotiation_history
    }
    ORDER {
        int id PK
        int offer_id FK
        int farmer_id FK
        int buyer_id FK
        int transporter_id FK
        string crop_name
        float quantity_kg
        float total_order_amount
        string escrow_status "DEPOSITED | RELEASED | REFUNDED"
        string order_status "CREATED | IN_TRANSIT | DELIVERED | DISPUTED"
        string delivery_otp
    }
    LOGISTICS_TRIP {
        int id PK
        int order_id FK
        int transporter_id FK
        string vehicle_number
        string current_status "ASSIGNED | PICKUP_DONE | IN_TRANSIT | DELIVERED"
        float freight_fare
    }
```

---

## 🔌 API Documentation & Endpoints

Interactive Swagger UI documentation is available locally at: **[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)**

### Authentication (`/api/auth`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/send-otp` | Request mobile verification OTP (Demo OTP: `123456`) |
| `POST` | `/api/auth/verify-otp` | Verify OTP, create session, or auto-register new user |
| `GET` | `/api/auth/users` | List registered platform users (filtered by role) |

### Farmer Services (`/api/farmer`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/farmer/crops` | Fetch registered crops for a farmer |
| `POST` | `/api/farmer/crops` | Register new harvest listing |
| `POST` | `/api/farmer/analyze-quality` | Run CV analysis on uploaded crop image |
| `GET` | `/api/farmer/matched-buyers` | Get matched buyer requirements with compatibility score |
| `GET` | `/api/farmer/offers` | Fetch incoming trade offers |
| `POST` | `/api/farmer/offers/counter` | Submit counter-offer to buyer |
| `POST` | `/api/farmer/offers/accept/{id}`| Accept buyer offer and lock escrow deal |

### Buyer Services (`/api/buyer`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/buyer/requirements` | Fetch active bulk procurement requirements |
| `POST` | `/api/buyer/requirements` | Post new crop sourcing requirement |
| `GET` | `/api/buyer/matched-farmers` | Discover matching farmer listings with AI scoring |
| `POST` | `/api/buyer/offers` | Send initial trade offer to a farmer |
| `POST` | `/api/buyer/offers/counter` | Counter a farmer's proposed pricing |
| `POST` | `/api/buyer/offers/accept/{id}`| Accept farmer counter and create escrow-backed order |

### Transporter Services (`/api/transporter`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/transporter/available-loads`| Public load board of unassigned farm deliveries |
| `POST` | `/api/transporter/accept-load` | Claim a delivery job and assign vehicle |
| `GET` | `/api/transporter/my-trips` | View assigned active and completed shipments |
| `POST` | `/api/transporter/update-status` | Advance delivery stage or finalize with recipient OTP |

### Market Intelligence & AI (`/api/market`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/market/prices` | Live APMC mandi benchmark prices |
| `GET` | `/api/market/ai-prediction` | 1D/3D/7D regression forecast & recommendation |
| `GET` | `/api/market/best-market` | Net profit optimizer factoring in freight costs |
| `GET` | `/api/market/demand-forecast` | 7-day demand index and supply deficit analysis |

### Order & Escrow Management (`/api/orders`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/orders/` | List orders filtered by user ID and role |
| `GET` | `/api/orders/{order_id}` | Detailed order breakdown with trip and escrow status |
| `POST` | `/api/orders/dispute` | Raise an order dispute with photographic evidence |

### Admin Operations (`/api/admin`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/metrics` | Platform KPIs: GMV, trades, disputes, active loads |
| `GET` | `/api/admin/kyc-pending` | Queue of unverified users |
| `POST` | `/api/admin/kyc/verify/{id}` | Approve or reject user KYC |
| `POST` | `/api/admin/mandi-price` | Update APMC benchmark rate |
| `GET` | `/api/admin/disputes` | List all open and resolved disputes |
| `POST` | `/api/admin/dispute/resolve` | Resolve dispute and release/refund escrow funds |

### Voice Assistant (`/api/voice`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `POST` | `/api/voice/query` | Process vernacular natural language query (EN, HI, MR) |

---

## 📁 Directory Structure

```
AgroMitraX/
│
├── backend/                        # FastAPI Backend Service
│   ├── routers/                    # Modular API Route Controllers
│   │   ├── admin.py                # Admin metrics, KYC, mandi rates, disputes
│   │   ├── auth.py                 # OTP login, session verification, user list
│   │   ├── buyer.py                # Sourcing requirements, matching, offers
│   │   ├── farmer.py               # Crop listing, AI scan, counter offers
│   │   ├── market.py               # Mandi rates, AI forecasts, net profit
│   │   ├── orders.py               # Order tracking, escrow status, disputes
│   │   ├── transporter.py          # Load board, trip stages, OTP verification
│   │   └── voice.py                # Natural language voice assistant router
│   ├── ai_engine.py                # Computer Vision, regression, and matching algorithms
│   ├── database.py                 # SQLAlchemy engine, declarative base, DB sessions
│   ├── models.py                   # Relational ORM models (Users, Crops, Orders, etc.)
│   ├── seed_data.py                # Demonstration dataset seeder
│   ├── requirements.txt            # Python dependencies (FastAPI, Pillow, NumPy, etc.)
│   ├── Procfile                    # Deployment execution command
│   ├── .env.example                # Backend environment configuration
│   └── main.py                     # Central FastAPI application instance & CORS
│
├── frontend/                       # React 18 + Vite Web Application
│   ├── src/
│   │   ├── components/             # Reusable UI Components
│   │   │   ├── AuthModal.jsx       # Trilingual phone OTP authentication modal
│   │   │   ├── LandingPage.jsx     # Hero section, feature showcase, role entry
│   │   │   ├── Navbar.jsx          # Role indicator, language picker, voice launcher
│   │   │   └── VoiceModal.jsx      # Push-to-talk vernacular speech modal
│   │   ├── pages/                  # Role-Specific Dashboards
│   │   │   ├── FarmerDashboard.jsx # Scanner, market prices, AI forecast, offers
│   │   │   ├── BuyerDashboard.jsx  # Sourcing board, requirements, escrow funding
│   │   │   ├── TransporterDashboard.jsx # Load board, trip stages, OTP delivery
│   │   │   └── AdminDashboard.jsx  # KPI metrics, KYC review, dispute arbitration
│   │   ├── services/
│   │   │   └── api.js              # Axios REST client with offline storage fallback
│   │   ├── translations.js         # Comprehensive trilingual dictionary (EN, HI, MR)
│   │   ├── App.jsx                 # View state switcher and authentication state
│   │   ├── main.jsx                # Application root mount
│   │   └── index.css               # Modern emerald design system styles
│   ├── package.json                # Frontend dependencies (React, Lucide, Axios, Vite)
│   ├── vite.config.js              # Vite bundler configuration
│   └── .env.example                # Frontend environment configuration
│
├── DEPLOY_RENDER.md                # Step-by-step Render deployment manual
├── render.yaml                     # Infrastructure-as-code blueprint for Render
├── requirements.txt                # Root-level requirements mirror
├── start.bat                       # 1-Click dual-server launcher for Windows
└── README.md                       # Comprehensive platform documentation
```

---

## 🔑 Pre-Seeded Demo Accounts

The database is pre-seeded with sample users for testing all four platform roles. When testing OTP authentication, use the simulated demo OTP: **`123456`**.

| Role | Name | Phone Number | Location | Demo OTP | Features to Test |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Farmer** | Ramesh Patil | `9876543210` | Baramati, Pune | `123456` | Crop listing, AI scan, price prediction, counter-offer |
| **Buyer** | Vikram Mehta (ABC Foods) | `9123456780` | Vashi, Navi Mumbai | `123456` | Post requirements, match farmers, lock escrow |
| **Transporter** | Sanjay Shinde (Shinde Roadlines) | `9888777666` | Hadapsar, Pune | `123456` | Claim loads, progress shipment, verify OTP |
| **Admin** | AgroMitra Super Admin | `9999900000` | Pune Central | `123456` | Review KPIs, verify KYC documents, resolve disputes |

*Note: Order `#1024` is pre-seeded in the `IN_TRANSIT` status with Delivery Verification OTP: **`4829`**.*

---

## 💻 Local Development Setup

### Prerequisites
- **Python 3.10+**: [Download Python](https://www.python.org/downloads/)
- **Node.js 18+ & npm**: [Download Node.js](https://nodejs.org/)

---

### Option 1: Quick Launch (Windows)
Double-click [`start.bat`](file:///c:/Users/solan/OneDrive/Desktop/AgroMitraX/start.bat) in the project root. This starts both the FastAPI backend and the Vite frontend simultaneously.

---

### Option 2: Manual Step-by-Step Setup

#### 1. Start Backend
```bash
# Navigate to backend folder
cd backend

# (Optional) Create and activate virtual environment
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the FastAPI server
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
*Backend runs on: **[http://127.0.0.1:8000](http://127.0.0.1:8000)** | Swagger Docs: **[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)***

#### 2. Start Frontend
In a new terminal window:
```bash
# Navigate to frontend folder
cd frontend

# Install node dependencies
npm install

# Start Vite development server
npm run dev
```
*Frontend runs on: **[http://localhost:5173](http://localhost:5173)***

---

## 🚀 Production Deployment

### Backend on Render
The repository includes a ready-to-use [`render.yaml`](file:///c:/Users/solan/OneDrive/Desktop/AgroMitraX/render.yaml) blueprint:
1. Push this repository to GitHub or GitLab.
2. In the [Render Dashboard](https://dashboard.render.com/), choose **New + ➔ Blueprint**.
3. Select your repository. Render automatically configures the Python web service, dependencies, and health check.
4. Set optional environment variables:
   - `DATABASE_URL`: PostgreSQL connection string (defaults to SQLite if omitted).
   - `FRONTEND_URL`: `*` or your production frontend domain.

### Frontend on Vercel / Netlify
1. Connect your repository to Vercel or Netlify.
2. Set **Root Directory** to `frontend`.
3. Set **Build Command** to `npm run build` and **Publish Directory** to `dist`.
4. Add environment variable:
   ```env
   VITE_API_BASE_URL=https://<your-render-backend-url>.onrender.com/api
   ```

---

## 🛡️ Security & Integrity

- **Strict Escrow Protocol:** Funds are held in platform custody and cannot be released without matching the recipient's secure OTP.
- **Role-Based Separation:** Clean architectural isolation between Farmer, Buyer, Transporter, and Admin operations.
- **Dispute Audit Trail:** All offers and counter-offers maintain immutable JSON negotiation histories for admin arbitration.

---

## 📄 License
This project is developed for the **Smart India Hackathon (SIH) 2026** under the MIT License.
