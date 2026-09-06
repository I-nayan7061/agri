import sqlite3
import os

db_paths = [
    r"c:\Users\solan\OneDrive\Desktop\AgroMitraX\agromitra.db",
    r"c:\Users\solan\OneDrive\Desktop\AgroMitraX\backend\agromitra.db"
]

for db_path in db_paths:
    if not os.path.exists(db_path):
        continue
    print(f"Migrating schema for {db_path}...")
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Get current columns for markets
    cursor.execute("PRAGMA table_info(markets)")
    market_cols = [row[1] for row in cursor.fetchall()]
    
    if "agmarknet_market_code" not in market_cols:
        cursor.execute("ALTER TABLE markets ADD COLUMN agmarknet_market_code VARCHAR")
        print("Added agmarknet_market_code to markets")
    if "state_code" not in market_cols:
        cursor.execute("ALTER TABLE markets ADD COLUMN state_code VARCHAR DEFAULT 'MH'")
        print("Added state_code to markets")

    # Get current columns for market_prices
    cursor.execute("PRAGMA table_info(market_prices)")
    mp_cols = [row[1] for row in cursor.fetchall()]

    new_mp_columns = [
        ("commodity_id", "INTEGER"),
        ("grade", "VARCHAR DEFAULT 'FAQ'"),
        ("min_price_quintal", "FLOAT DEFAULT 0.0"),
        ("max_price_quintal", "FLOAT DEFAULT 0.0"),
        ("modal_price_quintal", "FLOAT DEFAULT 0.0"),
        ("min_price_kg", "FLOAT DEFAULT 0.0"),
        ("max_price_kg", "FLOAT DEFAULT 0.0"),
        ("modal_price_kg", "FLOAT DEFAULT 0.0"),
        ("arrivals_tonnes", "FLOAT DEFAULT 0.0"),
        ("market_trend", "VARCHAR DEFAULT 'Rising 📈'"),
        ("recommendation_insight", "VARCHAR DEFAULT 'High demand in APMC'"),
        ("net_profit_advantage_text", "VARCHAR DEFAULT 'Standard benchmark rate'"),
        ("ground_observation_price_quintal", "FLOAT"),
        ("ground_observation_price_kg", "FLOAT"),
        ("ground_observation_time", "VARCHAR"),
        ("ground_reporter_count", "INTEGER DEFAULT 0"),
        ("ground_confidence", "FLOAT DEFAULT 0.0"),
        ("source_type", "VARCHAR DEFAULT 'OFFICIAL_MSAMB'"),
        ("source_reported_at", "VARCHAR DEFAULT 'Today, 10:15 AM'"),
        ("agromitra_fetched_at", "TIMESTAMP"),
        ("freshness_tag", "VARCHAR DEFAULT 'OFFICIAL_TODAY'")
    ]

    for col_name, col_def in new_mp_columns:
        if col_name not in mp_cols:
            try:
                cursor.execute(f"ALTER TABLE market_prices ADD COLUMN {col_name} {col_def}")
                print(f"Added {col_name} to market_prices")
            except Exception as e:
                print(f"Column {col_name} error: {e}")

    conn.commit()
    conn.close()

print("Schema migration complete!")
