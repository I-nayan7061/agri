import axios from 'axios';
import { MAHARASHTRA_MARKETS_MASTER } from './marketsData';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

const client = axios.create({
  baseURL: API_BASE,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Auto-attach user auth credentials if logged in
client.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('agromitra_user');
    if (raw) {
      const u = JSON.parse(raw);
      if (u?.id) {
        config.headers['X-User-Id'] = String(u.id);
        config.headers['Authorization'] = `Bearer jwt-token-demo-${u.id}-${u.role || 'farmer'}`;
      }
    }
  } catch (e) {
    // Ignore JSON parse errors
  }
  return config;
});

// Intercept 401 Unauthorized responses to notify UI access control
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('agromitra_auth_required', {
          detail: {
            message: error.response.data?.detail || "Authentication required: Please login or sign up."
          }
        }));
      }
    }
    return Promise.reject(error);
  }
);

// Offline Mock Cache Fallback
const OFFLINE_STORAGE_KEY = 'agromitra_offline_cache';

export const api = {
  // Auth
  sendOtp: async (phone, role) => {
    try {
      const res = await client.post('/auth/send-otp', { phone, role });
      return res.data;
    } catch {
      return { success: true, demo_otp: '123456', message: 'Demo OTP (Offline)' };
    }
  },

  verifyOtp: async (payload) => {
    try {
      const res = await client.post('/auth/verify-otp', payload);
      return res.data;
    } catch {
      return {
        success: true,
        user: { id: 1, name: payload.name || 'Ramesh Patil', role: payload.role || 'farmer', village_or_city: 'Baramati, Pune', preferred_language: 'en' },
        token: 'demo-offline-token'
      };
    }
  },

  // Farmer Crops
  getCrops: async (farmerId = 1) => {
    try {
      const res = await client.get(`/farmer/crops?farmer_id=${farmerId}`);
      localStorage.setItem(OFFLINE_STORAGE_KEY + '_crops', JSON.stringify(res.data));
      return res.data;
    } catch {
      const cached = localStorage.getItem(OFFLINE_STORAGE_KEY + '_crops');
      return cached ? JSON.parse(cached) : [
        { id: 1, name: 'Tomato', variety: 'Vaibhav Red', quantity_kg: 500, quality_grade: 'Grade A', quality_confidence: 0.92, expected_price_per_kg: 30, harvest_date: '2026-09-15', location: 'Baramati Farm, Pune', status: 'AVAILABLE' },
        { id: 2, name: 'Onion', variety: 'Nashik Red', quantity_kg: 1200, quality_grade: 'Grade A', quality_confidence: 0.94, expected_price_per_kg: 22, harvest_date: '2026-09-18', location: 'Baramati Farm, Pune', status: 'AVAILABLE' }
      ];
    }
  },

  addCrop: async (cropData) => {
    try {
      const res = await client.post('/farmer/crops', cropData);
      return res.data;
    } catch {
      return {
        success: true,
        crop: { id: Date.now(), ...cropData, quality_grade: 'Grade A', quality_confidence: 0.92, status: 'AVAILABLE' },
        ai_quality_evaluation: { estimated_grade: 'Grade A', confidence_pct: 92.4, attributes: { color_uniformity: '94% Red Ripeness', surface_defects: '0.5% (Very Low)', firmness: 'Optimal' } }
      };
    }
  },

  deleteCrop: async (cropId) => {
    try {
      const res = await client.delete(`/farmer/crops/${cropId}`);
      return res.data;
    } catch {
      return { success: true, message: 'Crop listing deleted' };
    }
  },

  getAllAvailableCrops: async (cropName = 'All', qualityGrade = 'All', district = 'All') => {
    try {
      const params = new URLSearchParams();
      if (cropName && cropName !== 'All') params.append('crop_name', cropName);
      if (qualityGrade && qualityGrade !== 'All') params.append('quality_grade', qualityGrade);
      if (district && district !== 'All') params.append('district', district);
      const res = await client.get(`/buyer/all-crops?${params.toString()}`);
      return res.data;
    } catch {
      return [
        { id: 1, farmer_id: 1, farmer_name: 'Ramesh Patil', village: 'Baramati, Pune', name: 'Tomato', variety: 'Vaibhav Red', quantity_kg: 500, quality_grade: 'Grade A', quality_confidence: 0.92, expected_price_per_kg: 30, harvest_date: '2026-09-15', location: 'Baramati Farm, Pune', status: 'AVAILABLE' },
        { id: 2, farmer_id: 1, farmer_name: 'Ramesh Patil', village: 'Baramati, Pune', name: 'Onion', variety: 'Nashik Red', quantity_kg: 1200, quality_grade: 'Grade A', quality_confidence: 0.94, expected_price_per_kg: 22, harvest_date: '2026-09-18', location: 'Baramati Farm, Pune', status: 'AVAILABLE' }
      ];
    }
  },

  analyzeCropQuality: async (file, cropName = 'Tomato') => {
    try {
      const formData = new FormData();
      formData.append('crop_name', cropName);
      formData.append('file', file);
      const res = await client.post('/farmer/analyze-quality', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return res.data;
    } catch {
      return {
        success: true,
        crop: cropName,
        estimated_grade: 'Grade A',
        confidence_pct: 92.4,
        attributes: {
          color_uniformity: '94% Optimal Red Ripeness (Simulated/Offline)',
          surface_defects: '0.5% (Very Low)',
          firmness: 'Export Standard',
          texture_metric: '142.8 Index'
        },
        pixel_telemetry: {
          r_mean: 182.4,
          g_mean: 45.2,
          b_mean: 38.6,
          resolution: '256x256 RGB'
        }
      };
    }
  },

  getMatchedBuyers: async (cropId = 1) => {
    try {
      const res = await client.get(`/farmer/matched-buyers?crop_id=${cropId}`);
      return res.data;
    } catch {
      return [
        { requirement_id: 1, buyer_id: 2, buyer_name: 'ABC Foods & Retails', buyer_location: 'Vashi APMC Central Hub, Mumbai', crop_name: 'Tomato', quantity_needed_kg: 2000, max_offered_price: 32, match_score: 94.2, is_verified: true },
        { requirement_id: 2, buyer_id: 3, buyer_name: 'FreshMart Agrotech', buyer_location: 'Kalyan Cold Storage, Thane', crop_name: 'Tomato', quantity_needed_kg: 1000, max_offered_price: 30, match_score: 87.5, is_verified: true }
      ];
    }
  },

  getFarmerOffers: async (farmerId = 1) => {
    try {
      const res = await client.get(`/farmer/offers?farmer_id=${farmerId}`);
      return res.data;
    } catch {
      return [
        { id: 1, crop_id: 1, crop_name: 'Tomato', buyer_id: 2, buyer_name: 'ABC Foods', proposed_price_per_kg: 30, quantity_kg: 500, total_amount: 15000, status: 'PENDING', last_action_by: 'buyer' }
      ];
    }
  },

  acceptOffer: async (offerId) => {
    try {
      const res = await client.post(`/farmer/offers/accept/${offerId}`);
      return res.data;
    } catch {
      return { success: true, message: 'Offer accepted (offline mode)', order_id: 1024 };
    }
  },

  counterOffer: async (offerId, farmerId, counterPrice, note = '') => {
    try {
      const res = await client.post('/farmer/offers/counter', { offer_id: offerId, farmer_id: farmerId, counter_price: counterPrice, note });
      return res.data;
    } catch {
      return { success: true, message: 'Counter-offer dispatched' };
    }
  },

  // Maharashtra Market Directory & 3-Layer Intelligence
  getCommoditiesMaster: async () => {
    try {
      const res = await client.get('/market/commodities');
      return res.data;
    } catch {
      return [
        { id: 1, name: 'Tomato', marathi_name: 'टोमॅटो', hindi_name: 'टमाटर', category: 'Vegetables' },
        { id: 2, name: 'Onion', marathi_name: 'कांदा', hindi_name: 'प्याज', category: 'Vegetables' },
        { id: 3, name: 'Soybean', marathi_name: 'सोयाबीन', hindi_name: 'सोयाबीन', category: 'Oilseeds' },
        { id: 4, name: 'Wheat', marathi_name: 'गहू', hindi_name: 'गेहूं', category: 'Grains' },
        { id: 5, name: 'Pomegranate', marathi_name: 'डाळिंब', hindi_name: 'अनार', category: 'Fruits' },
        { id: 6, name: 'Cotton', marathi_name: 'कापूस', hindi_name: 'कपास', category: 'Fibers' },
        { id: 7, name: 'Potato', marathi_name: 'बटाटा', hindi_name: 'आलू', category: 'Vegetables' },
        { id: 8, name: 'Green Chilli', marathi_name: 'हिरवी मिरची', hindi_name: 'हरी मिर्च', category: 'Vegetables' }
      ];
    }
  },

  getMaharashtraDistricts: async () => {
    try {
      const res = await client.get('/market/districts');
      return res.data;
    } catch {
      const districtMap = {};
      MAHARASHTRA_MARKETS_MASTER.forEach(m => {
        if (!districtMap[m.district]) {
          districtMap[m.district] = { district: m.district, total_markets: 0 };
        }
        districtMap[m.district].total_markets += 1;
      });
      return Object.values(districtMap);
    }
  },

  getMarketDirectory: async (district = 'All', crop = 'All', search = '', unit = 'kg') => {
    try {
      const params = new URLSearchParams();
      if (district && district !== 'All') params.append('district', district);
      if (crop && crop !== 'All') params.append('crop', crop);
      if (search) params.append('search', search);
      params.append('unit', unit);
      const res = await client.get(`/market/directory?${params.toString()}`);
      return res.data;
    } catch {
      let list = [...MAHARASHTRA_MARKETS_MASTER];
      if (district && district !== 'All') {
        list = list.filter(m => m.district.toLowerCase() === district.toLowerCase());
      }
      if (crop && crop !== 'All') {
        list = list.filter(m => m.commodities?.some(c => c.crop_name.toLowerCase().includes(crop.toLowerCase())));
      }
      if (search) {
        const q = search.toLowerCase();
        list = list.filter(m => 
          m.name.toLowerCase().includes(q) || 
          m.district.toLowerCase().includes(q) || 
          m.taluka.toLowerCase().includes(q) || 
          m.commodities?.some(c => c.crop_name.toLowerCase().includes(q))
        );
      }
      return list;
    }
  },

  getMarketDetails: async (marketId = 1, unit = 'kg') => {
    try {
      const res = await client.get(`/market/details/${marketId}?unit=${unit}`);
      return res.data;
    } catch {
      const found = MAHARASHTRA_MARKETS_MASTER.find(m => m.id === Number(marketId)) || MAHARASHTRA_MARKETS_MASTER[0];
      return found;
    }
  },

  getMarketCropHistory: async (marketId = 1, crop = 'Tomato', days = 30, unit = 'kg') => {
    try {
      const res = await client.get(`/market/history/${marketId}?crop=${encodeURIComponent(crop)}&days=${days}&unit=${unit}`);
      return res.data;
    } catch {
      const labels = [];
      const modal_prices = [];
      const base = crop.toLowerCase().includes('tomato') ? 28 : (crop.toLowerCase().includes('onion') ? 32 : 45);
      for (let i = days; i >= 0; i--) {
        labels.push(`Day -${i}`);
        const p_kg = Math.round(base * (0.90 + (0.12 * (days - i) / days)) * 10) / 10;
        modal_prices.push(unit === 'quintal' ? p_kg * 100 : p_kg);
      }
      return { market_id: marketId, crop, labels, modal_prices };
    }
  },

  searchMarketsAndCrops: async (query = '') => {
    try {
      const res = await client.get(`/market/search?query=${encodeURIComponent(query)}`);
      return res.data;
    } catch {
      return [];
    }
  },

  getNearbyMarketComparison: async (crop = 'Tomato', currentMarketId = 1, quantityKg = 1000, unit = 'kg') => {
    try {
      const res = await client.get(`/market/nearby-comparison?crop=${encodeURIComponent(crop)}&current_market_id=${currentMarketId}&quantity_kg=${quantityKg}&unit=${unit}`);
      return res.data;
    } catch {
      return {
        crop,
        quantity_kg: quantityKg,
        reference_market: 'Pune Market Yard',
        comparison: [
          { market_id: 32, market_name: 'Mumbai APMC Central Terminal (Vashi)', district: 'Thane', crop_name: crop, modal_price: unit === 'quintal' ? 3300 : 33, modal_price_kg: 33, modal_price_quintal: 3300, distance_km: 140, freight_cost: 2660, gross_revenue: 33000, net_revenue: 30000, net_profit_per_quintal: 3000, price_trend: 'UP', is_highest_net: true, advantage_text: '+₹2,500 higher net payout' },
          { market_id: 1, market_name: 'Pune Market Yard (Gultekdi)', district: 'Pune', crop_name: crop, modal_price: unit === 'quintal' ? 2800 : 28, modal_price_kg: 28, modal_price_quintal: 2800, distance_km: 0, freight_cost: 450, gross_revenue: 28000, net_revenue: 27256, net_profit_per_quintal: 2725, price_trend: 'UP', is_current: true },
          { market_id: 4, market_name: 'Baramati APMC Market', district: 'Pune', crop_name: crop, modal_price: unit === 'quintal' ? 2650 : 26.5, modal_price_kg: 26.5, modal_price_quintal: 2650, distance_km: 95, freight_cost: 1918, gross_revenue: 26500, net_revenue: 24300, net_profit_per_quintal: 2430, price_trend: 'UP' },
          { market_id: 8, market_name: 'Satara Market Yard', district: 'Satara', crop_name: crop, modal_price: unit === 'quintal' ? 2600 : 26, modal_price_kg: 26, modal_price_quintal: 2600, distance_km: 110, freight_cost: 2165, gross_revenue: 26000, net_revenue: 23560, net_profit_per_quintal: 2356, price_trend: 'STABLE' }
        ]
      };
    }
  },

  observeMarketPrice: async (payload) => {
    try {
      const res = await client.post('/market/observe', payload);
      return res.data;
    } catch (err) {
      const detail = err.response?.data?.detail || 'Observation could not be submitted';
      return { success: false, message: detail };
    }
  },

  syncMarketData: async () => {
    try {
      const res = await client.post('/market/sync');
      return res.data;
    } catch {
      return { status: 'SUCCESS', source: 'MSAMB Centralized Snapshot', records_upserted: 35 };
    }
  },

  getSyncStatus: async () => {
    try {
      const res = await client.get('/market/sync-status');
      return res.data;
    } catch {
      return { status: 'SUCCESS', source_name: 'MSAMB_CENTRAL', last_sync: 'Today, 10:15 AM' };
    }
  },

  // Storage & Warehouses
  getWarehouses: async (district = 'All', type = 'All') => {
    try {
      const params = new URLSearchParams();
      if (district && district !== 'All') params.append('district', district);
      if (type && type !== 'All') params.append('type', type);
      const res = await client.get(`/storage/warehouses?${params.toString()}`);
      return res.data;
    } catch {
      return [
        { id: 1, name: 'Pune Agri Cold Chain & Storage Hub', district: 'Pune', taluka: 'Haveli', address: 'Gate 4, Market Yard, Gultekdi, Pune', warehouse_type: 'COLD_STORAGE', capacity_mt: 6000, available_mt: 2800, temperature_range: '2°C - 6°C', rate_per_quintal_per_month: 45, contact_phone: '+91 20 2426 8890' },
        { id: 2, name: 'Baramati Mega Agro Warehouse', district: 'Pune', taluka: 'Baramati', address: 'MIDC Phase 2, Baramati, Pune', warehouse_type: 'DRY_WAREHOUSE', capacity_mt: 12000, available_mt: 5400, temperature_range: 'Ventilated Ambient', rate_per_quintal_per_month: 28, contact_phone: '+91 2112 245000' },
        { id: 3, name: 'Lasalgaon Controlled Atmosphere Onion Storage', district: 'Nashik', taluka: 'Niphad', address: 'Near Railway Siding, Lasalgaon', warehouse_type: 'COLD_STORAGE', capacity_mt: 15000, available_mt: 4200, temperature_range: '1°C - 3°C', rate_per_quintal_per_month: 40, contact_phone: '+91 2550 268100' },
        { id: 4, name: 'Vashi Terminal Cold Logistics Facility', district: 'Thane', taluka: 'Navi Mumbai', address: 'Sector 19, Turbhe-Vashi APMC, Navi Mumbai', warehouse_type: 'COLD_STORAGE', capacity_mt: 8000, available_mt: 1900, temperature_range: '-2°C - 4°C', rate_per_quintal_per_month: 55, contact_phone: '+91 22 2789 4400' }
      ];
    }
  },

  bookStorage: async (bookingData) => {
    try {
      const res = await client.post('/storage/book', bookingData);
      return res.data;
    } catch {
      return { success: true, booking_id: Date.now(), total_cost: 675, status: 'CONFIRMED' };
    }
  },

  getUserStorageBookings: async (userId = 1) => {
    try {
      const res = await client.get(`/storage/user/${userId}`);
      return res.data;
    } catch {
      return [
        { id: 1, crop_name: 'Tomato', quantity_quintals: 15, start_date: '2026-09-05', duration_months: 1, total_cost: 675, status: 'CONFIRMED', warehouse_name: 'Pune Agri Cold Chain & Storage Hub', district: 'Pune', address: 'Gate 4, Market Yard, Gultekdi, Pune' }
      ];
    }
  },

  // Market & Price Forecast
  getMarketPrices: async (crop = 'Tomato') => {
    try {
      const res = await client.get(`/market/prices?crop=${crop}`);
      return res.data;
    } catch {
      return [
        { mandi_name: 'Pune APMC', crop_name: 'Tomato', min_price: 25, max_price: 30, modal_price: 28, distance_km: 25, price_trend: 'UP' },
        { mandi_name: 'Mumbai APMC (Vashi)', crop_name: 'Tomato', min_price: 27, max_price: 34, modal_price: 32, distance_km: 140, price_trend: 'UP' },
        { mandi_name: 'Nashik Mandi', crop_name: 'Tomato', min_price: 24, max_price: 29, modal_price: 27, distance_km: 190, price_trend: 'DOWN' }
      ];
    }
  },

  getPriceForecast: async (crop = 'Tomato', location = 'Pune') => {
    try {
      const res = await client.get(`/market/price-forecast?crop=${crop}&location=${location}`);
      return res.data;
    } catch {
      return {
        crop,
        current_modal_price: 28.0,
        forecast_1_day: { min: 29.0, max: 31.0, avg: 30.0 },
        forecast_3_days: { min: 31.0, max: 34.0, avg: 32.5 },
        forecast_7_days: { min: 32.0, max: 36.0, avg: 34.0 },
        recommendation: 'WAIT 2-3 DAYS',
        badge_color: 'green',
        recommendation_reason: 'High demand & regional weather alerts in Mumbai expected to push prices up by ~12%.',
        history: { labels: ['Day -6', 'Day -5', 'Day -4', 'Day -3', 'Day -2', 'Yesterday', 'Today'], prices: [25.0, 25.5, 26.0, 26.5, 27.0, 27.5, 28.0] }
      };
    }
  },
  // Alias for backward compatibility
  getAiPrediction: async (crop = 'Tomato', location = 'Pune') => {
    return api.getPriceForecast(crop, location);
  },

  getBestMarket: async (crop = 'Tomato', quantityKg = 500, location = 'Pune') => {
    try {
      const res = await client.get(`/market/best-market?crop=${crop}&quantity_kg=${quantityKg}&location=${location}`);
      return res.data;
    } catch {
      return {
        crop,
        quantity_kg: quantityKg,
        best_market_name: 'Mumbai APMC (Vashi)',
        best_net_income: 13500,
        local_net_income: 13000,
        extra_profit: 500,
        comparison_table: [
          { mandi_name: 'Pune APMC', modal_price: 28, distance_km: 25, transport_cost: 1000, gross_revenue: 14000, net_income: 13000, is_best: false },
          { mandi_name: 'Mumbai APMC (Vashi)', modal_price: 32, distance_km: 140, transport_cost: 2500, gross_revenue: 16000, net_income: 13500, is_best: true },
          { mandi_name: 'Nashik Mandi', modal_price: 27, distance_km: 190, transport_cost: 2800, gross_revenue: 13500, net_income: 10700, is_best: false }
        ]
      };
    }
  },

  getDemandForecast: async (crop = 'Tomato') => {
    try {
      const res = await client.get(`/market/demand-forecast?crop=${crop}`);
      return res.data;
    } catch {
      return {
        success: true,
        crop,
        demand_trend: 'SURGING',
        demand_index: 128.5,
        weekly_growth_pct: 14.2,
        supply_deficit_pct: 18.5,
        institutional_buyers_active: 42,
        projected_arrivals_tons: 320.0,
        primary_driver: 'High institutional demand from Mumbai metro retail chains.'
      };
    }
  },

  // Buyer
  getBuyerRequirements: async (buyerId = 2) => {
    try {
      const res = await client.get(`/buyer/requirements?buyer_id=${buyerId}`);
      return res.data;
    } catch {
      return [
        { id: 1, crop_name: 'Tomato', quantity_kg: 2000, quality_grade: 'Grade A', max_price_per_kg: 32, deadline_date: '2026-09-18', delivery_location: 'Vashi APMC Central Hub, Mumbai', status: 'ACTIVE' },
        { id: 2, crop_name: 'Onion', quantity_kg: 5000, quality_grade: 'Grade A', max_price_per_kg: 25, deadline_date: '2026-09-22', delivery_location: 'Vashi APMC Central Hub, Mumbai', status: 'ACTIVE' }
      ];
    }
  },

  postRequirement: async (reqData) => {
    try {
      const res = await client.post('/buyer/requirements', reqData);
      return res.data;
    } catch {
      return { success: true, requirement: { id: Date.now(), ...reqData, status: 'ACTIVE' } };
    }
  },

  getMatchedFarmersForBuyer: async (reqId = 1, cropName = 'Tomato') => {
    try {
      const res = await client.get(`/buyer/matched-farmers?requirement_id=${reqId}&crop_name=${cropName}`);
      return res.data;
    } catch {
      return [
        { crop_id: 1, farmer_id: 1, farmer_name: 'Ramesh Patil', village: 'Baramati, Pune', crop_name: 'Tomato', variety: 'Vaibhav Red', available_quantity_kg: 500, quality_grade: 'Grade A', expected_price: 30, match_score: 94.2 }
      ];
    }
  },

  sendBuyerOffer: async (offerData) => {
    try {
      const res = await client.post('/buyer/offers', offerData);
      return res.data;
    } catch {
      return { success: true, message: 'Offer sent to farmer!' };
    }
  },

  
  getBuyerOffers: async (buyerId = 2) => {
    try {
      const res = await client.get('/buyer/offers?buyer_id=' + buyerId);
      return res.data;
    } catch {
      return [
        {
          id: 1,
          crop_id: 1,
          crop_name: 'Tomato',
          crop_variety: 'Vaibhav Red',
          farmer_id: 1,
          farmer_name: 'Ramesh Patil',
          farmer_location: 'Baramati, Pune',
          proposed_price_per_kg: 31,
          quantity_kg: 500,
          total_amount: 15500,
          status: 'COUNTERED',
          last_action_by: 'farmer',
          negotiation_history: [
            { sender: 'buyer', price: 30, note: 'Initial offer for 500 KG @ ₹30/kg', timestamp: '2 hours ago' },
            { sender: 'farmer', price: 31, note: 'Farmer countered: High Grade A quality ripeness', timestamp: 'Just now' }
          ]
        }
      ];
    }
  },

  acceptBuyerOffer: async (offerId) => {
    try {
      const res = await client.post('/buyer/offers/accept/' + offerId);
      return res.data;
    } catch {
      return { success: true, message: 'Offer accepted (offline mode)' };
    }
  },

  counterBuyerOffer: async (offerId, buyerId, counterPrice, note = '') => {
    try {
      const res = await client.post('/buyer/offers/counter', { offer_id: offerId, buyer_id: buyerId, counter_price: counterPrice, note });
      return res.data;
    } catch {
      return { success: true, message: 'Revised counter-offer sent to farmer' };
    }
  },

  // Transporter
  getAvailableLoads: async () => {
    try {
      const res = await client.get('/transporter/available-loads');
      return res.data;
    } catch {
      return [
        { order_id: 1025, crop_name: 'Onion', quantity_kg: 1200, pickup_location: 'Baramati, Pune', drop_location: 'Vashi, Mumbai', distance_km: 140, freight_fare: 2200 }
      ];
    }
  },

  acceptLoad: async (orderId, transporterId = 4) => {
    try {
      const res = await client.post('/transporter/accept-load', { order_id: orderId, transporter_id: transporterId });
      return res.data;
    } catch {
      return { success: true, message: 'Load claimed successfully!' };
    }
  },

  getMyTrips: async (transporterId = 4) => {
    try {
      const res = await client.get(`/transporter/my-trips?transporter_id=${transporterId}`);
      return res.data;
    } catch {
      return [
        { trip_id: 1, order_id: 1024, crop_name: 'Tomato', quantity_kg: 500, pickup_address: 'Baramati Farm, Pune', drop_address: 'Vashi APMC Central Hub, Mumbai', distance_km: 140, freight_fare: 1200, current_status: 'IN_TRANSIT', order_status: 'IN_TRANSIT' }
      ];
    }
  },

  updateTripStatus: async (orderId, newStatus, deliveryOtp = null) => {
    try {
      const res = await client.post('/transporter/update-status', { order_id: orderId, new_status: newStatus, delivery_otp: deliveryOtp });
      return res.data;
    } catch {
      return { success: true, message: `Status updated to ${newStatus}` };
    }
  },

  getTransporterVehicles: async (transporterId = 4) => {
    try {
      const res = await client.get(`/transporter/vehicles?transporter_id=${transporterId}`);
      return res.data;
    } catch {
      return [
        { id: 1, vehicle_number: 'MH-12-AB-5678', vehicle_type: 'Mini Truck (1.5 Ton)', capacity_tons: 1.5, rc_verified: true, is_available: true }
      ];
    }
  },

  addTransporterVehicle: async (vehicleData) => {
    try {
      const res = await client.post('/transporter/vehicles', vehicleData);
      return res.data;
    } catch {
      return { success: true, vehicle: { id: Date.now(), ...vehicleData, rc_verified: true, is_available: true } };
    }
  },

  toggleVehicleAvailability: async (vehicleId) => {
    try {
      const res = await client.post(`/transporter/vehicles/toggle/${vehicleId}`);
      return res.data;
    } catch {
      return { success: true, is_available: false };
    }
  },

  // Orders
  getOrders: async (userId = null, role = null) => {
    try {
      const url = userId && role ? `/orders/?user_id=${userId}&role=${role}` : '/orders/';
      const res = await client.get(url);
      return res.data;
    } catch {
      return [
        { id: 1024, crop_name: 'Tomato', quantity_kg: 500, crop_price_per_kg: 30, crop_total_amount: 15000, transport_fee: 1200, total_order_amount: 16200, escrow_status: 'DEPOSITED', order_status: 'IN_TRANSIT', delivery_otp: '4829', farmer_name: 'Ramesh Patil', buyer_name: 'ABC Foods', transporter_name: 'Sanjay Shinde (Shinde Roadlines)' }
      ];
    }
  },

  // Admin
  getAdminMetrics: async () => {
    try {
      const res = await client.get('/admin/metrics');
      return res.data;
    } catch {
      return { farmers_count: 1420, buyers_count: 185, transporters_count: 64, active_crops_count: 892, total_orders: 420, completed_deals: 385, total_trade_volume_inr: 12850000, open_disputes: 0, platform_health: 'OPTIMAL' };
    }
  },

  getPendingKyc: async () => {
    try {
      const res = await client.get('/admin/kyc-pending');
      return res.data;
    } catch {
      return [];
    }
  },

  verifyKyc: async (userId) => {
    try {
      const res = await client.post(`/admin/kyc/verify/${userId}`);
      return res.data;
    } catch {
      return { success: true, message: 'User verified' };
    }
  },

  updateMandiPrice: async (priceData) => {
    try {
      const res = await client.post('/admin/mandi-price', priceData);
      return res.data;
    } catch {
      return { success: true, message: 'Mandi price updated successfully (offline mode)' };
    }
  },

  getDisputes: async () => {
    try {
      const res = await client.get('/admin/disputes');
      return res.data;
    } catch {
      return [];
    }
  },

  resolveDispute: async (disputeId, resolution, adminNotes = '') => {
    try {
      const res = await client.post('/admin/dispute/resolve', {
        dispute_id: disputeId,
        resolution,
        admin_notes: adminNotes
      });
      return res.data;
    } catch {
      return { success: true, message: 'Dispute resolved successfully' };
    }
  },

  // AgroMitra Voice
  askVoice: async (query, language = 'mr') => {
    try {
      const res = await client.post('/voice/query', { query, language });
      return res.data;
    } catch {
      let spoken = "Today's APMC modal rate for Tomato is ₹28 to ₹33/KG. Market Insight: Wait 2 days for higher net realization.";
      if (language === 'mr') {
        spoken = 'आज तुमच्या जवळच्या बाजारपेठेत टोमॅटोचा भाव ₹२८ ते ₹३२ किलो आहे. मार्केट सल्ला: २ दिवस थांबा.';
      } else if (language === 'hi') {
        spoken = 'आज आपके नजदीकी बाजार में टमाटर का भाव ₹28 से ₹32 किलो है। मंडी सलाह: 2 दिन प्रतीक्षा करें।';
      }
      return {
        detected_intent: 'GET_MARKET_PRICE',
        crop: 'Tomato',
        market_name: 'Pune Market Yard',
        market_id: 1,
        modal_price: 28.0,
        min_price: 25.0,
        max_price: 30.0,
        arrivals: '1,240 Qtl',
        spoken_response: spoken,
        confidence: 0.95,
        market_card: {
          name: 'Pune Market Yard',
          district: 'Pune',
          crop: 'Tomato',
          modal_price: 28.0,
          min_price: 25.0,
          max_price: 30.0,
          last_updated: 'Today, 10:42 AM'
        }
      };
    }
  }
};
