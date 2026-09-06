"""
AgroMitraX Market Normalizer Engine
Handles dual unit conversions (₹/Quintal <-> ₹/kg), outlier detection,
multi-lingual commodity & district alias mapping (Marathi / Hindi / English),
and price movement trend analysis.
"""

from typing import Dict, Optional, Tuple, Any

# Master Dictionary of Traded Commodities with Local Marathi & Hindi Names
COMMODITY_MASTER_CATALOG = [
    {
        "id": 1,
        "name": "Tomato",
        "marathi_name": "टोमॅटो",
        "hindi_name": "टमाटर",
        "category": "Vegetables",
        "standard_unit": "quintal",
        "aliases": ["tomato", "tomatoes", "tamatar", "टोमॅटो", "टमाटर", "vaibhav red", "roma"],
        "typical_min_kg": 8.0,
        "typical_max_kg": 85.0
    },
    {
        "id": 2,
        "name": "Onion",
        "marathi_name": "कांदा",
        "hindi_name": "प्याज",
        "category": "Vegetables",
        "standard_unit": "quintal",
        "aliases": ["onion", "onions", "pyaj", "pyaz", "kanda", "कांदा", "प्याज", "nashik red", "garva"],
        "typical_min_kg": 10.0,
        "typical_max_kg": 65.0
    },
    {
        "id": 3,
        "name": "Soybean",
        "marathi_name": "सोयाबीन",
        "hindi_name": "सोयाबीन",
        "category": "Oilseeds",
        "standard_unit": "quintal",
        "aliases": ["soybean", "soya", "soyabean", "सोयाबीन", "js-335", "yellow soybean"],
        "typical_min_kg": 35.0,
        "typical_max_kg": 80.0
    },
    {
        "id": 4,
        "name": "Wheat",
        "marathi_name": "गहू",
        "hindi_name": "गेहूं",
        "category": "Grains",
        "standard_unit": "quintal",
        "aliases": ["wheat", "gehu", "gahu", "गहू", "गेहूं", "lokwan", "sharbati", "tukdi"],
        "typical_min_kg": 20.0,
        "typical_max_kg": 50.0
    },
    {
        "id": 5,
        "name": "Pomegranate",
        "marathi_name": "डाळिंब",
        "hindi_name": "अनार",
        "category": "Fruits",
        "standard_unit": "quintal",
        "aliases": ["pomegranate", "dalimb", "anar", "डाळिंब", "अनार", "bhagwa", "arakta", "ruby"],
        "typical_min_kg": 40.0,
        "typical_max_kg": 200.0
    },
    {
        "id": 6,
        "name": "Cotton",
        "marathi_name": "कापूस",
        "hindi_name": "कपास",
        "category": "Fibers",
        "standard_unit": "quintal",
        "aliases": ["cotton", "kapas", "kapus", "कापूस", "कपास", "bt cotton"],
        "typical_min_kg": 55.0,
        "typical_max_kg": 110.0
    },
    {
        "id": 7,
        "name": "Potato",
        "marathi_name": "बटाटा",
        "hindi_name": "आलू",
        "category": "Vegetables",
        "standard_unit": "quintal",
        "aliases": ["potato", "potatoes", "batata", "aloo", "बटाटा", "आलू", "jyoti", "pukhraj"],
        "typical_min_kg": 12.0,
        "typical_max_kg": 45.0
    },
    {
        "id": 8,
        "name": "Green Chilli",
        "marathi_name": "हिरवी मिरची",
        "hindi_name": "हरी मिर्च",
        "category": "Vegetables",
        "standard_unit": "quintal",
        "aliases": ["green chilli", "chilli", "mirchi", "mirch", "हिरवी मिरची", "हरी मिर्च", "g4", "jawala"],
        "typical_min_kg": 25.0,
        "typical_max_kg": 95.0
    },
    {
        "id": 9,
        "name": "Ginger",
        "marathi_name": "आले",
        "hindi_name": "अदरक",
        "category": "Spices",
        "standard_unit": "quintal",
        "aliases": ["ginger", "ale", "adrak", "आले", "अदरक", "mahim"],
        "typical_min_kg": 40.0,
        "typical_max_kg": 160.0
    },
    {
        "id": 10,
        "name": "Turmeric",
        "marathi_name": "हळद",
        "hindi_name": "हल्दी",
        "category": "Spices",
        "standard_unit": "quintal",
        "aliases": ["turmeric", "halad", "haldi", "हळद", "हल्दी", "selam", "rajapore"],
        "typical_min_kg": 80.0,
        "typical_max_kg": 210.0
    },
    {
        "id": 11,
        "name": "Maize",
        "marathi_name": "मका",
        "hindi_name": "मक्का",
        "category": "Grains",
        "standard_unit": "quintal",
        "aliases": ["maize", "corn", "maka", "makka", "मका", "मक्का"],
        "typical_min_kg": 16.0,
        "typical_max_kg": 35.0
    },
    {
        "id": 12,
        "name": "Bajra",
        "marathi_name": "बाजरी",
        "hindi_name": "बाजरा",
        "category": "Grains",
        "standard_unit": "quintal",
        "aliases": ["bajra", "pearl millet", "bajri", "बाजरी", "बाजरा"],
        "typical_min_kg": 20.0,
        "typical_max_kg": 42.0
    }
]

# Quick alias lookup index
ALIAS_MAP: Dict[str, Dict[str, Any]] = {}
for crop in COMMODITY_MASTER_CATALOG:
    for a in crop["aliases"]:
        ALIAS_MAP[a.strip().lower()] = crop
    ALIAS_MAP[crop["name"].lower()] = crop
    ALIAS_MAP[crop["marathi_name"]] = crop
    ALIAS_MAP[crop["hindi_name"]] = crop


def resolve_commodity(crop_query: str) -> Optional[Dict[str, Any]]:
    """
    Resolves any multi-lingual crop string (English, Marathi, Hindi, or variety alias)
    to its standard master record.
    """
    if not crop_query:
        return None
    normalized = crop_query.strip().lower()
    
    # Exact lookup
    if normalized in ALIAS_MAP:
        return ALIAS_MAP[normalized]
    
    # Substring / fuzzy match
    for alias, record in ALIAS_MAP.items():
        if alias in normalized or normalized in alias:
            return record

    return None


def quintal_to_kg(price_quintal: float) -> float:
    """Converts ₹/Quintal to ₹/kg (1 quintal = 100 kg)."""
    return round(float(price_quintal) / 100.0, 2)


def kg_to_quintal(price_kg: float) -> float:
    """Converts ₹/kg to ₹/Quintal (1 quintal = 100 kg)."""
    return round(float(price_kg) * 100.0, 2)


def validate_price_record(min_p: float, max_p: float, modal_p: float, crop_record: Optional[Dict[str, Any]] = None, unit: str = "quintal") -> Tuple[bool, str]:
    """
    Validates price integrity:
    1. Positive values
    2. Min <= Modal <= Max
    3. Not an extreme outlier (e.g. data-entry error ₹99999)
    """
    if min_p <= 0 or max_p <= 0 or modal_p <= 0:
        return False, "Prices must be positive numbers"
    
    if min_p > max_p:
        return False, f"Minimum price ({min_p}) cannot exceed Maximum price ({max_p})"
    
    if not (min_p <= modal_p <= max_p):
        return False, f"Modal price ({modal_p}) must lie between Min ({min_p}) and Max ({max_p})"
    
    # Outlier check if commodity limits are known
    if crop_record:
        p_kg = modal_p if unit == "kg" else (modal_p / 100.0)
        min_allowed = crop_record.get("typical_min_kg", 5.0) * 0.4
        max_allowed = crop_record.get("typical_max_kg", 200.0) * 2.5
        if p_kg < min_allowed or p_kg > max_allowed:
            return False, f"Price ₹{p_kg}/kg is outside plausible agricultural sanity bounds ({min_allowed} - {max_allowed})"

    return True, "Valid"


def calculate_price_trend(previous_modal: float, current_modal: float) -> Tuple[str, str, float]:
    """
    Returns (trend_code: UP/DOWN/STABLE, market_trend_text, pct_change)
    """
    if previous_modal <= 0:
        return "STABLE", "Stable ⚖️", 0.0
    
    pct_change = round(((current_modal - previous_modal) / previous_modal) * 100.0, 1)
    if pct_change >= 2.5:
        return "UP", f"Rising 📈 (+{pct_change}%)", pct_change
    elif pct_change <= -2.5:
        return "DOWN", f"Falling 📉 ({pct_change}%)", pct_change
    else:
        return "STABLE", "Stable ⚖️", pct_change
