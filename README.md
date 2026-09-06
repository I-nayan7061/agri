# 🌾 AgroMitraX — AI Agricultural Market Linkage & Mandi Intelligence Platform

[![FastAPI](https://img.shields.io/badge/FastAPI-0.109.0-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.3.1-61DAFB.svg?logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.2-646CFF.svg?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB.svg?logo=python&logoColor=white)](https://python.org)
[![SQLite / PostgreSQL](https://img.shields.io/badge/Database-SQLite%20%7C%20PostgreSQL-4169E1.svg)](https://www.sqlite.org/)
[![MSAMB Integration](https://img.shields.io/badge/Data%20Source-MSAMB%20Official-16a34a.svg)](https://www.msamb.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> **Smart India Hackathon (SIH) 2026**  
> An end-to-end, AI-powered agricultural marketplace and official mandi intelligence system connecting **Farmers**, **Institutional Buyers**, **Transporters**, and **Market Administrators**. AgroMitraX eliminates middlemen exploitation through multi-mandi transparent price discovery (covering all **36 Maharashtra districts and 168+ APMC markets**), official MSAMB daily pipeline integration, crowdsourced farmer ground-truth auction reporting, dual-unit conversion (`₹/kg` $\leftrightarrow$ `₹/Quintal`), automated freight net profit optimization, milestone-locked escrow payments, computer vision crop grading, and a trilingual Web Speech API voice assistant.

---

## 📑 Table of Contents

1. [Problem Statement & The AgroMitraX Solution](#-problem-statement--the-agromitrax-solution)
2. [Key Innovations & Differentiators](#-key-innovations--differentiators)
3. [High-Level Architecture](#-high-level-architecture)
4. [Official Mandi Intelligence & 3-Layer Data Engine](#-official-mandi-intelligence--3-layer-data-engine)
5. [Key Stakeholders & Feature Portals](#-key-stakeholders--feature-portals)
   - [1. Farmer Portal](#1-farmer-portal)
   - [2. Market Directory & Mandi Intelligence](#2-market-directory--mandi-intelligence)
   - [3. Buyer / Institutional Sourcing Portal](#3-buyer--institutional-sourcing-portal)
   - [4. Transporter & Logistics Portal](#4-transporter--logistics-portal)
   - [5. Admin Control Center](#5-admin-control-center)
6. [AI / ML Core Capabilities](#-aiml-core-capabilities)
7. [Trilingual Web Speech API Voice Assistant ("Ask AgroMitra")](#-trilingual-web-speech-api-voice-assistant-ask-agromitra)
8. [Complete Database Schema](#-complete-database-schema)
9. [API Documentation & Endpoints](#-api-documentation--endpoints)
10. [Directory Structure](#-directory-structure)
11. [Pre-Seeded Demo Accounts](#-pre-seeded-demo-accounts)
12. [Local Development Setup](#-local-development-setup)
13. [Production Deployment](#-production-deployment)

---

## 🎯 Problem Statement & The AgroMitraX Solution

### The Challenge in Indian Agriculture
- **Price Asymmetry & Middlemen:** Farmers receive only a fraction of final consumer value due to non-transparent, multi-layered commission agents (*arhtiyas*).
- **Sub-Optimal Market Selection:** Farmers sell at their closest mandi unaware that a market 40 km away might offer 25–40% higher net realization even after freight expenses.
- **Payment Insecurity & Credit Risk:** Delayed settlements, arbitrary cash deductions, and default risks on informal credit.
- **Subjective Quality Assessment:** Manual ocular inspections lead to arbitrary visual quality grading deductions on the auction floor.
- **Language & Digital Literacy Barriers:** Complex enterprise dashboards exclude vernacular-speaking rural farmers.

### The AgroMitraX Solution
- **Official MSAMB Mandi Pipeline:** Automatically ingests and normalizes official commodity prices, arrivals, and varieties from the Maharashtra State Agricultural Marketing Board across all 36 districts.
- **Transparent Freshness (No Fake "Live" Badges):** Displays authentic APMC reporting timestamps (`source_reported_at`) alongside ingestion timestamps (`agromitra_fetched_at`).
- **3-Layer Market Intelligence:** Combines official gazette MSAMB rates, real-time crowdsourced auction floor ground observations ($\pm 15\%$ guardrail), and cross-mandi net realization analytics.
- **Dual-Unit Standardization:** Instant seamless toggle between **`₹ / kg`** and **`₹ / Quintal`** ($1 \text{ Qtl} = 100 \text{ kg}$) across all cards, charts, and calculations.
- **AI Net-Profit Optimizer:** Real-time optimization formula:
  $$\text{Net Payout} = (\text{Modal Price} \times Q) - \text{Freight}(\text{Distance}, Q) - \text{APMC Mandi Cess}(1.05\%) - \text{Unloading}$$
- **Milestone Escrow Architecture:** Funds deposited by buyers prior to vehicle dispatch and released to the farmer and transporter strictly upon digital recipient OTP verification.
- **Computer Vision Quality Grading:** RGB color distribution, ripeness percentage, surface defect index, and firmness analysis classifies harvests into export/processing standards (*Grade A/B/C*).
- **Trilingual Web Speech Voice Assistant:** Hands-free voice querying in **Marathi (`mr-IN`)**, **Hindi (`hi-IN`)**, and **English (`en-IN`)** with natural speech synthesis playback.

---

## ✨ Key Innovations & Differentiators

| Capability | Traditional Agri-Apps | AgroMitraX Platform |
| :--- | :--- | :--- |
| **Mandi Price Source** | Hardcoded mock rates or delayed scraped single mandis | **Official MSAMB daily pipeline** covering **36 districts & 168+ APMC markets** in Maharashtra |
| **Data Freshness** | Misleading "Real-Time / Live" labels | **Transparent dual timestamps**: APMC reporting time + AgroMitra fetch time |
| **Ground-Truth Validation** | None | **Layer 2 Crowdsourced Auction Floor Reports** by verified farmers with confidence scoring & $\pm 15\%$ outlier guards |
| **Market Comparison** | Raw mandi prices only | **Net Realization Engine** factoring in truck transport distance, fuel, loading, and 1.05% APMC cess |
| **Unit Standardization** | Confusing mix of kg or quintal | **1-Click Persistent Dual-Unit Toggle** (`₹/kg` $\leftrightarrow$ `₹/Quintal`) across entire UI |
| **Voice Interaction** | Basic search bar or fake timeout prompts | **Real HTML5 Web Speech API** with continuous listening, silence auto-submit, and trilingual speech synthesis |
| **Payment Security** | Informal cash or unverified credit | **Milestone Escrow** released only upon cryptographic delivery OTP verification |
| **Quality Assessment** | Subjective trader inspection | **Computer Vision Pixel Scanner** calculating ripeness %, defect %, and grade confidence |

---

## 🏛️ High-Level Architecture

```
                    ┌────────────────────────────────────────────────────────┐
                    │               AgroMitraX Web Frontend                  │
                    │         (React 18 + Vite + Modern Emerald UI)          │
                    └───────┬───────────────────┬───────────────────┬────────┘
                            │                   │                   │
                   Trilingual Speech        REST API           Offline Sync
                   (Web Speech API)      (Axios Client)       (LocalStorage)
                            │                   │                   │
                            ▼                   ▼                   ▼
    ┌────────────────────────────────────────────────────────────────────────┐
    │                      FastAPI Central Application                       │
    ├───────────────────┬───────────────────┬────────────────────────────────┤
    │  Routers          │  Core AI Engine   │  Data Access Layer             │
    │  • /api/auth      │  • MSAMB Pipeline │  • SQLAlchemy 2.0 ORM          │
    │  • /api/market    │  • CV Grading     │  • SQLite (Dev) / Postgres     │
    │  • /api/farmer    │  • Price Predict  │  • Connection Pooling          │
    │  • /api/buyer     │  • Net Optimizer  │  • Pydantic V2 Schemas         │
    │  • /api/transport │  • Buyer Match    │                                │
    │  • /api/orders    │  • Voice NLP      │                                │
    │  • /api/admin     │  • Ground Truth   │                                │
    │  • /api/voice     │    Engine         │                                │
    └───────────────────┴─────────┬─────────┴────────────────────────────────┘
                                  │
                                  ▼
    ┌────────────────────────────────────────────────────────────────────────┐
    │                       Database Layer (ACID)                            │
    │  • 168+ Maharashtra APMCs & Sub-Yards across all 36 Districts          │
    │  • 11 Core Traded Commodities (Onion, Soybean, Cotton, Turmeric, etc.) │
    │  • Time-Series Price History, Ground Observations, Escrow Orders      │
    └────────────────────────────────────────────────────────────────────────┘
```

---

## 📊 Official Mandi Intelligence & 3-Layer Data Engine

Every market and commodity profile in AgroMitraX is powered by our **3-Layer Intelligence Architecture**:

```
┌────────────────────────────────────────────────────────────────────────┐
│  🟢 Layer 1: Official Gazette MSAMB Mandi Rate                         │
│  • Source: Maharashtra State Agricultural Marketing Board             │
│  • Attributes: Min, Max, Modal Price (₹/Qtl & ₹/kg), Daily Arrivals    │
│  • Provenance: Timestamped with exact APMC committee publication time  │
└────────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│  🔵 Layer 2: Farmer Ground-Truth Auction Floor Observation             │
│  • Source: Verified local farmers physically present on the yard floor │
│  • Guardrails: ±15% dynamic deviation guardrail against collusion     │
│  • Confidence: Weighted by reporter count and cluster consistency     │
└────────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│  🟣 Layer 3: Market Trend & Net Realization Advantage                  │
│  • Metrics: 7/30/90-Day price trends, projected 3-day price trajectory │
│  • Realization: Net in-pocket payout after transport distance and cess │
└────────────────────────────────────────────────────────────────────────┘
```

### Coverage Across All 36 Maharashtra Districts:
- **Western Maharashtra:** Pune (Gultekdi, Baramati, Junnar, Manchar), Satara (Karad, Phaltan, Wai), Kolhapur (Shahu Market Yard, Gadhinglaj), Sangli (Tasgaon, Islampur), Solapur (Pandharpur, Barshi, Karmala).
- **North Maharashtra / Khandesh:** Nashik (Lasalgaon, Pimpalgaon, Malegaon, Yeola, Sinnar), Jalgaon (Bhusawal, Raver, Chopda), Dhule (Shirpur, Sakri), Nandurbar (Shahada, Navapur), Ahmednagar (Rahata, Sangamner, Shrirampur).
- **Marathwada:** Chhatrapati Sambhajinagar (Jadhavwadi, Vaijapur), Jalna (Ambad, Partur), Latur (Udgir, Nilanga, Ausa), Nanded (Loha, Kinwat), Parbhani (Gangakhed, Selu), Beed (Majalgaon, Ambajogai), Dharashiv (Tuljapur, Omerga), Hingoli (Basmath).
- **Vidarbha:** Nagpur (Kalamna Market Yard, Katol, Saoner), Amravati (Morshi, Warud, Achalpur), Akola (Akot, Murtizapur), Yavatmal (Pusad, Wani), Buldhana (Khamgaon, Malkapur, Mehkar), Washim (Risod, Karanja Lad), Wardha (Hinganghat, Arvi), Chandrapur (Warora, Rajura), Bhandara (Tumsar), Gondia (Tirora), Gadchiroli (Chamorshi).
- **Konkan & MMR:** Mumbai (Vashi APMC Central Terminal, Ghatkopar), Thane (Kalyan, Ulhasnagar), Palghar (Dahanu, Wada), Raigad (Panvel, Karjat), Ratnagiri (Chiplun), Sindhudurg (Kudal, Sawantwadi).

---

## 👥 Key Stakeholders & Feature Portals

### 1. Farmer Portal
* **Mobile OTP Sign-In:** Passwordless authentication with automatic role identification and GPS coordinate mapping.
* **Crop Registration with AI Quality Scanner:**
  - Multi-step registration wizard (crop variety, harvest volume, expected rate).
  - Instant Computer Vision photo scanner: calculates ripeness index (%), surface defect (%), firmness rating, and export grade (*Grade A, Grade B, Grade C*).
* **AI Price Prediction & Decision Horizon:**
  - Multivariate regression forecasts price trends for **1-Day**, **3-Day**, and **7-Day** horizons.
  - Actionable recommendation badges: **"WAIT 2-3 DAYS"** (projected surge) or **"SELL NOW"** (peak liquidity).
* **AI Net-Profit Mandi Optimizer:**
  - Evaluates regional APMC mandis factoring in distance and freight rates.
  - Highlights the single highest-margin market and displays extra profit in rupees.
* **Interactive Counter-Negotiation Drawer:**
  - Review incoming buyer trade offers, accept deals, or submit counter-offers with complete negotiation audit histories.
* **Order Escrow Tracker:**
  - Milestone tracker (*Deal Locked ➔ Escrow Deposited ➔ Transporter Assigned ➔ In Transit ➔ Delivered ➔ Payment Released*).

---

### 2. Market Directory & Mandi Intelligence
* **Comprehensive 168+ Mandi Explorer:** Search by market name, district, or taluka.
* **Persistent Dual-Unit Toggle:** Switch the entire interface between **`₹ / kg`** and **`₹ / Quintal`** with instant recalculation.
* **Filter by District & Commodity:** Instant multi-parameter filtering covering Onion, Tomato, Potato, Soybean, Wheat, Cotton, Gram, Turmeric, Ginger, Pomegranate, Maize, and Garlic.
* **Deep-Dive Market Profile:**
  - Traded commodities list with Min, Max, and Modal prices.
  - Daily arrivals in Quintals and Metric Tonnes.
  - APMC contact details, operating hours, and physical address.
  - 7/30/90-Day interactive historical price trend charts.
* **Interactive Net Realization Simulator:**
  - Custom lot-size slider (500 kg to 10,000 kg / 5 to 100 Quintals).
  - Dynamically calculates freight, handling, and 1.05% APMC cess to display net realization.
* **Report Live Mandi Rate (Ground Truth Ingestion):**
  - Farmers physically present at auction floors can submit observed rates.
  - Protected by a $\pm 15\%$ sanity guardrail and cluster-weighted confidence scoring.

---

### 3. Buyer / Institutional Sourcing Portal
* **Post Bulk Procurement Requirements:** Specify commodity, quantity in kg/quintals, target grade, price ceiling, and delivery warehouse.
* **AI Farmer Discovery:** Browse harvest listings ranked by weighted compatibility scores.
* **1-Click Direct Offers & Counter-Negotiations:** Submit formal purchase offers and negotiate in real time.
* **Settlement & Payment Recording:**
  - Record offline cash settlements, bank transfers, or UPI transactions.
  - Direct integration ready for Razorpay/UPI digital gateways.
  - Milestone-locked escrow deposit to ensure supply guarantee.
* **Delivery Verification:** Inspect transit milestones and verify delivery via recipient OTP to trigger payout.

---

### 4. Transporter & Logistics Portal
* **Public Farm-to-Mandi Load Board:** Browse available shipments with origin farm clusters, drop-off terminals, cargo weight, and guaranteed freight earnings.
* **1-Click Load Claim:** Claim deliveries and assign registered vehicle details (Mini Truck, 1.5–5 Ton).
* **Trip Progression:** Update stages: `ASSIGNED` ➔ `PICKUP_DONE` ➔ `IN_TRANSIT` ➔ `ARRIVED` ➔ `DELIVERED`.
* **Cryptographic Delivery Verification:** Delivery completion requires entering the recipient's secret Delivery OTP, triggering immediate freight payout.

---

### 5. Admin Control Center
* **Executive KPI Dashboard:** Real-time metrics: Gross Merchandise Value (GMV), Active Trade Volume, Total Verified Farmers, Active Transporters, and Pending Disputes.
* **KYC Document Verification Pipeline:** Review submitted government IDs (Aadhaar, Land Revenue 7/12 Records, GST Certificates) with 1-click approve/reject actions.
* **Mandi Rate Controls & Anomaly Guard:** Monitor benchmark rates and set guardrails against sudden market distortions.
* **Dispute Arbitration Desk:** Review contested orders with photographic evidence and execute escrow releases or refunds.

---

## 🤖 AI/ML Core Capabilities

Located in [`backend/ai_engine.py`](backend/ai_engine.py):

| Capability | Algorithm / Technique | Practical Outcome |
| :--- | :--- | :--- |
| **AI-1: Price Prediction** | Multivariate regression incorporating historical APMC indices, seasonal cycles, and arrival volumes. | Produces 1-Day, 3-Day, and 7-Day price forecasts with upper/lower bounds. |
| **AI-2: Best Time to Sell** | Supply-demand elasticity and arrival trend modeling. | Generates binary recommendation: `WAIT 2-3 DAYS` vs `SELL NOW` with expected margin gain %. |
| **AI-3: Net Profit Optimizer** | Real-world freight formulation: $\text{Net} = (\text{Price} \times Q) - [\text{Base Fare} + (\text{Distance} \times \text{Rate/KM}) + \text{Cess}]$. | Highlights the single market maximizing take-home profit. |
| **AI-4: Buyer Matchmaking** | Weighted compatibility vector: $\text{Score} = 0.25(C) + 0.20(Q_g) + 0.15(Q_v) + 0.20(P) + 0.10(D) + 0.10(R)$. | Evaluates compatibility (0–100%) between farmer crop and buyer requirement. |
| **AI-5: Computer Vision Quality Scanner** | Pillow & NumPy pixel analysis: RGB histogram extraction, color variance, and edge sharpness. | Detects ripeness %, defect %, texture metrics, and classifies Grade A/B/C. |
| **AI-6: Demand & Deficit Forecasting** | Seasonal institutional procurement demand and arrival volume telemetry. | Calculates 7-day demand index curve, supply deficit %, and active buyer count. |
| **AI-7: Trilingual Voice NLU** | Multi-dialect keyword parsing, phonetic mapping, and Devanagari script detection. | Accurately interprets spoken queries in Marathi, Hindi, and English and generates audio responses. |

---

## 🎙️ Trilingual Web Speech API Voice Assistant ("Ask AgroMitra")

AgroMitraX features an enterprise-grade voice assistant engineered specifically for rural Indian farmers:

- **Web Speech API Integration:** Uses native `SpeechRecognition` / `webkitSpeechRecognition` for low-latency, in-browser speech-to-text.
- **Continuous Listening with Silence Detection:** Configured with `continuous = true` and `interimResults = true`, backed by an auto-submit timer (1.8s of silence) and manual tap-to-submit.
- **Animated Audio Waveform:** Real-time visual equalizer feedback confirming that the microphone is actively capturing sound.
- **Trilingual Dialect Support:**
  - **Marathi (`mr-IN`)**: *"पुण्यात टोमॅटोचा भाव काय आहे?"*, *"सोयाबीन विकण्यासाठी सर्वात चांगली बाजारपेठ कोणती?"*
  - **Hindi (`hi-IN`)**: *"नासिक में आज प्याज का भाव क्या है?"*, *"सतारा में अदरक का रेट बताओ"*
  - **English (`en-IN`)**: *"What is today's onion price in Lasalgaon?"*, *"Where can I sell my wheat for highest profit?"*
- **Devanagari Auto-Detection:** Automatically detects Marathi and Hindi characters and delivers audio responses in the matching vernacular language.
- **Benchmark Hub Routing:** Automatically queries the state's primary trading hub if no market is mentioned (e.g. Onion $\rightarrow$ Lasalgaon, Soybean $\rightarrow$ Latur, Turmeric $\rightarrow$ Sangli, Cotton $\rightarrow$ Akola, Ginger $\rightarrow$ Satara).
- **Speech Synthesis Playback:** Speaks the answer back aloud using `SpeechSynthesisUtterance` with a replay button and interactive Mandi Market Cards.

---

## 🗄️ Complete Database Schema

Defined in [`backend/models.py`](backend/models.py):

```mermaid
erDiagram
    USER ||--o{ CROP : registers
    USER ||--o{ BUYER_REQUIREMENT : posts
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ KYC_VERIFICATION : submits
    MARKET ||--o{ MARKET_PRICE : publishes
    MARKET ||--o{ MARKET_PRICE_OBSERVATION : records
    COMMODITY ||--o{ MARKET_PRICE : categorizes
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
    MARKET {
        int id PK
        string code UK
        string name
        string district
        string taluka
        string market_type "APMC_MAIN | SUB_MARKET"
        float latitude
        float longitude
        string operating_hours
        string contact_phone
    }
    COMMODITY {
        int id PK
        string name UK
        string name_mr
        string name_hi
        string category
        string standard_unit
    }
    MARKET_PRICE {
        int id PK
        int market_id FK
        int commodity_id FK
        string crop_name
        float min_price_kg
        float max_price_kg
        float modal_price_kg
        float min_price_quintal
        float max_price_quintal
        float modal_price_quintal
        float arrivals_quintal
        string source_reported_at
        string agromitra_fetched_at
        float ground_observation_price_kg
    }
    ORDER {
        int id PK
        int offer_id FK
        int farmer_id FK
        int buyer_id FK
        int transporter_id FK
        float total_order_amount
        string escrow_status "DEPOSITED | RELEASED | REFUNDED"
        string order_status "CREATED | IN_TRANSIT | DELIVERED | DISPUTED"
        string delivery_otp
    }
```

---

## 🔌 API Documentation & Endpoints

Interactive Swagger documentation is available at: **[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)**

### Market Intelligence (`/api/market`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/market/districts` | List all 36 Maharashtra districts with market counts |
| `GET` | `/api/market/directory` | Filterable directory of 168+ APMCs supporting `unit=kg` or `unit=quintal` |
| `GET` | `/api/market/details/{id}` | Deep-dive profile for a specific APMC with all traded crops |
| `GET` | `/api/market/commodities` | Master list of commodities with Marathi/Hindi aliases |
| `GET` | `/api/market/price-forecast` | 1D/3D/7D regression forecast and selling advice |
| `GET` | `/api/market/nearby-comparison` | Compare regional mandis by net profit after freight and cess |
| `POST` | `/api/market/observe` | Ingest crowdsourced farmer yard observation with $\pm 15\%$ validation |
| `POST` | `/api/market/sync` | Trigger automated MSAMB daily scrape and price update |

### Voice Assistant (`/api/voice`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `POST` | `/api/voice/query` | Process trilingual speech query (Marathi, Hindi, English) |
| `POST` | `/api/voice/ask` | Alias endpoint for natural language query execution |

### Authentication & Users (`/api/auth`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/send-otp` | Send mobile verification OTP (Demo OTP: `123456`) |
| `POST` | `/api/auth/verify-otp` | Verify OTP and authenticate or auto-register user |
| `GET` | `/api/auth/users` | List registered platform users filtered by role |

### Farmer Services (`/api/farmer`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/farmer/crops` | Fetch registered harvest listings for a farmer |
| `POST` | `/api/farmer/crops` | Register new harvest listing |
| `POST` | `/api/farmer/analyze-quality` | Run CV analysis on crop photo (ripeness, defects, grade) |
| `GET` | `/api/farmer/matched-buyers` | Get matched buyer requirements with compatibility scores |
| `GET` | `/api/farmer/offers` | Fetch incoming trade offers and counter history |
| `POST` | `/api/farmer/offers/counter` | Submit counter-offer to buyer |
| `POST` | `/api/farmer/offers/accept/{id}`| Accept buyer offer and lock escrow deal |

### Buyer Services (`/api/buyer`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/buyer/requirements` | Fetch active bulk procurement requirements |
| `POST` | `/api/buyer/requirements` | Post new bulk sourcing requirement |
| `GET` | `/api/buyer/matched-farmers` | Discover matching farmer listings with AI scores |
| `POST` | `/api/buyer/offers` | Send purchase offer to a farmer |
| `POST` | `/api/buyer/offers/counter` | Counter a farmer's proposed pricing |
| `POST` | `/api/buyer/offers/accept/{id}`| Accept counter and create escrow-backed order |

### Transporter Services (`/api/transporter`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/transporter/available-loads`| Public load board of unassigned farm deliveries |
| `POST` | `/api/transporter/accept-load` | Claim delivery job and assign vehicle |
| `GET` | `/api/transporter/my-trips` | View assigned active and completed trips |
| `POST` | `/api/transporter/update-status` | Advance trip stage or finalize with recipient OTP |

### Order & Dispute Management (`/api/orders`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/orders/` | List orders filtered by user ID and role |
| `GET` | `/api/orders/{order_id}` | Detailed order breakdown with trip and escrow status |
| `POST` | `/api/orders/dispute` | Raise an order dispute with photographic evidence |

### Admin Operations (`/api/admin`)
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/metrics` | Platform KPIs: GMV, trade volume, active users |
| `GET` | `/api/admin/kyc-pending` | Queue of unverified users |
| `POST` | `/api/admin/kyc/verify/{id}` | Approve or reject KYC documents |
| `GET` | `/api/admin/disputes` | List open disputes |
| `POST` | `/api/admin/dispute/resolve` | Resolve dispute and release/refund escrow balance |

---

## 📁 Directory Structure

```
AgroMitraX/
│
├── backend/                             # FastAPI Backend Service
│   ├── routers/                         # Route Controllers
│   │   ├── admin.py                     # Admin metrics, KYC, disputes
│   │   ├── auth.py                      # OTP authentication & sessions
│   │   ├── buyer.py                     # Sourcing requirements, matching, offers
│   │   ├── farmer.py                    # Crop listing, AI scan, counter offers
│   │   ├── market.py                    # MSAMB rates, 3-layer data, net profit
│   │   ├── orders.py                    # Order tracking, escrow status, disputes
│   │   ├── transporter.py               # Load board, trip stages, OTP delivery
│   │   └── voice.py                     # Trilingual voice assistant router
│   ├── services/                        # Market Pipeline & Automation
│   │   ├── msamb_scraper.py             # Official MSAMB daily scraper & snapshot
│   │   ├── market_normalizer.py         # Dual-unit conversion & outlier guards
│   │   ├── community_price_engine.py    # Farmer yard observation engine (±15%)
│   │   └── market_sync_service.py       # Orchestration pipeline
│   ├── ai_engine.py                     # CV grading, price forecasting, voice NLP
│   ├── database.py                      # SQLAlchemy engine & session maker
│   ├── models.py                        # Relational ORM models (168+ APMCs, Orders, etc.)
│   ├── seed_data.py                     # Demonstration dataset seeder
│   ├── requirements.txt                 # Backend Python dependencies
│   ├── Procfile                         # Deployment execution command
│   └── main.py                          # FastAPI application initialization & CORS
│
├── frontend/                            # React 18 + Vite Web Application
│   ├── src/
│   │   ├── components/                  # Reusable UI Components
│   │   │   ├── AuthModal.jsx            # Trilingual phone OTP authentication modal
│   │   │   ├── LandingPage.jsx          # Hero section, feature showcase, role entry
│   │   │   ├── Navbar.jsx               # Role indicator, language picker, voice launcher
│   │   │   └── VoiceModal.jsx           # Web Speech API push-to-talk modal
│   │   ├── pages/                       # Stakeholder Dashboards & Views
│   │   │   ├── FarmerDashboard.jsx      # Scanner, market prices, AI forecast, offers
│   │   │   ├── BuyerDashboard.jsx       # Sourcing board, requirements, settlements
│   │   │   ├── TransporterDashboard.jsx # Load board, trip stages, OTP delivery
│   │   │   ├── AdminDashboard.jsx       # KPI metrics, KYC review, dispute arbitration
│   │   │   └── MarketDirectory.jsx      # 168+ Maharashtra APMCs, 3-layer cards, dual-units
│   │   ├── services/
│   │   │   ├── api.js                   # Axios client with offline storage fallback
│   │   │   └── marketsData.js           # Comprehensive Maharashtra 36-district registry
│   │   ├── translations.js              # Comprehensive trilingual dictionary (EN, HI, MR)
│   │   ├── App.jsx                      # View switcher and authentication state
│   │   ├── main.jsx                     # Application mount + React ErrorBoundary
│   │   └── index.css                    # Modern emerald design system styles
│   ├── package.json                     # Frontend dependencies
│   └── vite.config.js                   # Vite configuration
│
├── agromitra.db                         # Pre-seeded SQLite database
├── DEPLOY_RENDER.md                     # Render deployment guide
├── render.yaml                          # Infrastructure-as-code blueprint
├── start.bat                            # 1-Click launcher for Windows
└── README.md                            # Complete platform documentation
```

---

## 🔑 Pre-Seeded Demo Accounts

The database is pre-seeded with sample users across all four roles. When authenticating with OTP, use the demo OTP: **`123456`**.

| Role | Name | Phone Number | Location | Demo OTP | Features to Test |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Farmer** | Ramesh Patil | `9876543210` | Baramati, Pune | `123456` | Crop listing, AI quality scan, price prediction, counter-offers |
| **Buyer** | Vikram Mehta (ABC Foods) | `9123456780` | Vashi, Navi Mumbai | `123456` | Post requirements, match farmers, escrow funding, settlements |
| **Transporter** | Sanjay Shinde (Shinde Roadlines) | `9888777666` | Hadapsar, Pune | `123456` | Claim loads, progress trip stages, verify recipient OTP |
| **Admin** | AgroMitra Super Admin | `9999900000` | Pune Central | `123456` | Review KPIs, verify KYC documents, resolve disputes |

*Note: Order `#1024` is pre-seeded in the `IN_TRANSIT` status with Delivery Verification OTP: **`4829`**.*

---

## 💻 Local Development Setup

### Prerequisites
- **Python 3.10+**: [Download Python](https://www.python.org/downloads/)
- **Node.js 18+ & npm**: [Download Node.js](https://nodejs.org/)

---

### Option 1: Quick Launch (Windows)
Double-click [`start.bat`](start.bat) in the project root. This starts both the FastAPI backend and Vite frontend simultaneously.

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
In a new terminal:
```bash
# Navigate to frontend folder
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev -- --port 5173
```
*Frontend runs on: **[http://localhost:5173](http://localhost:5173)***

---

## 🚀 Production Deployment

### Backend on Render
1. Push this repository to GitHub or GitLab.
2. In the [Render Dashboard](https://dashboard.render.com/), choose **New + ➔ Blueprint**.
3. Select this repository. Render automatically reads [`render.yaml`](render.yaml) and configures the Python web service.
4. Set environment variables:
   - `DATABASE_URL`: PostgreSQL connection string (defaults to SQLite if omitted).
   - `FRONTEND_URL`: Production frontend URL or `*`.

### Frontend on Vercel / Netlify
1. Connect your repository to Vercel or Netlify.
2. Set **Root Directory** to `frontend`.
3. Set **Build Command** to `npm run build` and **Publish Directory** to `dist`.
4. Add environment variable:
   ```env
   VITE_API_BASE_URL=https://<your-backend-service>.onrender.com/api
   ```

---

## 🛡️ Security & Integrity

- **Strict Escrow Protocol:** Funds are held in platform custody and can only be released upon matching the recipient's secure OTP.
- **Outlier Anomaly Guard:** Community ground observations that diverge by more than $\pm 15\%$ from official MSAMB benchmarks are automatically quarantined.
- **Immutable Negotiation Trail:** All offers and counter-offers maintain timestamped JSON negotiation histories for admin arbitration.
- **Client-Side Fault Isolation:** React `ErrorBoundary` wraps the UI tree, preventing silent white screens and presenting recovery tools.

---

## 📄 License
This project is developed for the **Smart India Hackathon (SIH) 2026** under the MIT License.
