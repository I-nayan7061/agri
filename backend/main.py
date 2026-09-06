import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
import seed_data
from routers import auth, farmer, buyer, transporter, orders, market, admin, voice, storage

# Initialize Database Schema
try:
    Base.metadata.create_all(bind=engine)
except Exception as e:
    print(f"Database schema initialization notice: {e}")

# Seed with Initial Demo Data
try:
    seed_data.seed_database()
except Exception as e:
    print(f"Seed notice: {e}")

app = FastAPI(
    title="AgroMitraX API",
    description="Digital agricultural market directory, price discovery, and transparent trade platform for Maharashtra.",
    version="2.0.0"
)

# Enable CORS for Frontend (Vite, Local, and Deployed Clients on Render/Vercel)
frontend_url = os.getenv("FRONTEND_URL", "")
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
if frontend_url and frontend_url != "*":
    origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:[0-9]+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register All Routers
app.include_router(auth.router)
app.include_router(farmer.router)
app.include_router(buyer.router)
app.include_router(transporter.router)
app.include_router(orders.router)
app.include_router(market.router)
app.include_router(storage.router)
app.include_router(admin.router)
app.include_router(voice.router)

@app.get("/")
def health_check():
    return {
        "status": "online",
        "service": "AgroMitraX Central API",
        "version": "2.0.0",
        "ai_engine": "ACTIVE",
        "environment": os.getenv("ENVIRONMENT", "production")
    }

@app.get("/health")
def liveness_probe():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    host = os.environ.get("HOST", "0.0.0.0")
    uvicorn.run("main:app", host=host, port=port, reload=False)
