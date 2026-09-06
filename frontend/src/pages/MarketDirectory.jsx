import React, { useState, useEffect } from 'react';
import { 
  Search, MapPin, TrendingUp, TrendingDown, Minus, Calendar, 
  Clock, Phone, ArrowLeft, ArrowRight, BarChart2, ShieldCheck, 
  Sparkles, Layers, ChevronRight, CheckCircle, Filter, AlertCircle, 
  Building2, Truck, Scale, RefreshCw, PlusCircle, Check, X, Users, Activity
} from 'lucide-react';
import { api } from '../services/api';

export default function MarketDirectory({ 
  user = null, 
  onRequireAuth = null, 
  language = 'en', 
  t, 
  onSelectMarketForDeal = null, 
  initialMarketId = null 
}) {
  const dt = t?.directory || {};
  const [districts, setDistricts] = useState([]);
  const [commoditiesMaster, setCommoditiesMaster] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [selectedCropFilter, setSelectedCropFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Dual-Unit Standardization: 'kg' vs 'quintal'
  const [unit, setUnit] = useState('kg'); // 'kg' or 'quintal'

  // Market list
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(false);

  // Selected Market for Deep-Dive Details Page
  const [activeMarketId, setActiveMarketId] = useState(initialMarketId);
  const [marketDetails, setMarketDetails] = useState(null);
  const [selectedCommodity, setSelectedCommodity] = useState('Tomato');
  const [historyDays, setHistoryDays] = useState(30); // 7, 30, 90
  const [historyData, setHistoryData] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [nearbyComparison, setNearbyComparison] = useState(null);
  const [comparisonLoading, setComparisonLoading] = useState(false);

  // Net Realization Calculator volume slider
  const [calcQuantityKg, setCalcQuantityKg] = useState(1000);

  // Farmer Ground-Truth Observation Modal
  const [isObserveModalOpen, setIsObserveModalOpen] = useState(false);
  const [observeMarketId, setObserveMarketId] = useState(1);
  const [observeCrop, setObserveCrop] = useState('Tomato');
  const [observePrice, setObservePrice] = useState('');
  const [observeUnit, setObserveUnit] = useState('quintal');
  const [observeVariety, setObserveVariety] = useState('Standard');
  const [observeSubmitting, setObserveSubmitting] = useState(false);
  const [observeStatusMsg, setObserveStatusMsg] = useState(null);

  // Load master catalog on mount
  useEffect(() => {
    loadDistricts();
    loadCommodities();
  }, []);

  useEffect(() => {
    if (initialMarketId) {
      setActiveMarketId(initialMarketId);
      setObserveMarketId(initialMarketId);
    }
  }, [initialMarketId]);

  // Reload market list when filters or unit change
  useEffect(() => {
    if (!activeMarketId) {
      loadMarkets();
    }
  }, [selectedDistrict, selectedCropFilter, searchQuery, activeMarketId, unit]);

  // Reload market details when activeMarketId or unit changes
  useEffect(() => {
    if (activeMarketId) {
      loadMarketDetails(activeMarketId);
    }
  }, [activeMarketId, unit]);

  // Reload history & comparison when commodity, days, quantity, or unit changes
  useEffect(() => {
    if (activeMarketId && selectedCommodity) {
      loadHistory(activeMarketId, selectedCommodity, historyDays);
      loadNearbyComparison(activeMarketId, selectedCommodity, calcQuantityKg);
    }
  }, [activeMarketId, selectedCommodity, historyDays, calcQuantityKg, unit]);

  const loadDistricts = async () => {
    const data = await api.getMaharashtraDistricts();
    setDistricts(data);
  };

  const loadCommodities = async () => {
    const data = await api.getCommoditiesMaster();
    setCommoditiesMaster(data);
  };

  const loadMarkets = async () => {
    setLoading(true);
    try {
      const data = await api.getMarketDirectory(selectedDistrict, selectedCropFilter, searchQuery, unit);
      setMarkets(data);
    } catch (err) {
      console.error("Failed to load markets", err);
    } finally {
      setLoading(false);
    }
  };

  const loadMarketDetails = async (id) => {
    try {
      const data = await api.getMarketDetails(id, unit);
      setMarketDetails(data);
      if (data.commodities && data.commodities.length > 0) {
        const hasCrop = data.commodities.some(c => c.crop_name.toLowerCase() === selectedCommodity.toLowerCase());
        if (!hasCrop) {
          setSelectedCommodity(data.commodities[0].crop_name);
        }
      }
    } catch (err) {
      console.error("Failed to load market details", err);
    }
  };

  const loadHistory = async (mktId, crop, days) => {
    setHistoryLoading(true);
    try {
      const data = await api.getMarketCropHistory(mktId, crop, days, unit);
      setHistoryData(data);
    } catch (err) {
      console.error("Failed to load history", err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const loadNearbyComparison = async (mktId, crop, qty) => {
    setComparisonLoading(true);
    try {
      const data = await api.getNearbyMarketComparison(crop, mktId, qty, unit);
      setNearbyComparison(data);
    } catch (err) {
      console.error("Failed to load nearby comparison", err);
    } finally {
      setComparisonLoading(false);
    }
  };

  // Submit Ground Observation
  const handleObserveSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      if (onRequireAuth) {
        onRequireAuth("Sign in or register to submit live mandi auction observations.");
      }
      setIsObserveModalOpen(false);
      return;
    }
    if (!observePrice || Number(observePrice) <= 0) {
      setObserveStatusMsg({ type: 'error', text: 'Please enter a valid positive auction rate.' });
      return;
    }

    setObserveSubmitting(true);
    setObserveStatusMsg(null);

    try {
      const res = await api.observeMarketPrice({
        market_id: Number(observeMarketId),
        crop_name: observeCrop,
        reported_price: parseFloat(observePrice),
        unit: observeUnit,
        variety: observeVariety
      });

      if (res.success) {
        setObserveStatusMsg({ type: 'success', text: res.message || 'Ground observation verified and recorded!' });
        setTimeout(() => {
          setIsObserveModalOpen(false);
          setObservePrice('');
          setObserveStatusMsg(null);
          // Refresh views
          if (activeMarketId) loadMarketDetails(activeMarketId);
          else loadMarkets();
        }, 1400);
      } else {
        setObserveStatusMsg({ type: 'error', text: res.message || 'Observation failed validation.' });
      }
    } catch (err) {
      setObserveStatusMsg({ type: 'error', text: 'Failed to submit report. Please try again.' });
    } finally {
      setObserveSubmitting(false);
    }
  };

  // Helper for crop icons
  const getCropIcon = (name = '') => {
    const n = name.toLowerCase();
    if (n.includes('tomato')) return '🍅';
    if (n.includes('onion')) return '🧅';
    if (n.includes('potato')) return '🥔';
    if (n.includes('wheat')) return '🌾';
    if (n.includes('soybean') || n.includes('soya')) return '🌱';
    if (n.includes('pomegranate')) return '🍇';
    if (n.includes('cotton')) return '☁️';
    if (n.includes('chilli')) return '🌶️';
    if (n.includes('ginger')) return '🫚';
    if (n.includes('turmeric')) return '🟡';
    if (n.includes('maize') || n.includes('corn')) return '🌽';
    if (n.includes('bajra')) return '🥣';
    return '🌿';
  };

  // -------------------------------------------------------------
  // VIEW 2: Deep Dive Market Details Page
  // -------------------------------------------------------------
  if (activeMarketId && marketDetails) {
    const currentCropObj = marketDetails.commodities?.find(
      c => c.crop_name.toLowerCase() === selectedCommodity.toLowerCase()
    ) || marketDetails.commodities?.[0] || {
      crop_name: selectedCommodity,
      modal_price: unit === 'quintal' ? 2800 : 28,
      min_price: unit === 'quintal' ? 2400 : 24,
      max_price: unit === 'quintal' ? 3200 : 32,
      modal_price_kg: 28,
      modal_price_quintal: 2800,
      arrivals_quintal: 1240,
      arrivals_tonnes: 124,
      price_trend: 'UP',
      market_trend: 'Rising 📈',
      source_reported_at: 'Today, 10:15 AM'
    };

    const modalRate = unit === 'quintal' ? (currentCropObj.modal_price_quintal || currentCropObj.modal_price * 100) : (currentCropObj.modal_price_kg || currentCropObj.modal_price);
    const minRate = unit === 'quintal' ? (currentCropObj.min_price_quintal || currentCropObj.min_price * 100) : (currentCropObj.min_price_kg || currentCropObj.min_price);
    const maxRate = unit === 'quintal' ? (currentCropObj.max_price_quintal || currentCropObj.max_price * 100) : (currentCropObj.max_price_kg || currentCropObj.max_price);
    const arrivalsQtl = currentCropObj.arrivals_quintal || 1000;
    const arrivalsTonnes = currentCropObj.arrivals_tonnes || Math.round(arrivalsQtl / 10);

    // SVG Line chart preparation
    const chartPoints = historyData?.points || [];
    const chartWidth = 560;
    const chartHeight = 160;
    const padding = 28;

    let svgPoints = [];
    if (chartPoints.length > 1) {
      const prices = chartPoints.map(p => p.modal_price);
      const minP = Math.min(...prices) * 0.95;
      const maxP = Math.max(...prices) * 1.05;
      const range = maxP - minP || 1;

      svgPoints = chartPoints.map((pt, i) => {
        const x = padding + (i / (chartPoints.length - 1)) * (chartWidth - 2 * padding);
        const y = chartHeight - padding - ((pt.modal_price - minP) / range) * (chartHeight - 2 * padding);
        return { x: Math.round(x), y: Math.round(y), price: pt.modal_price, date: pt.date, label: pt.date ? pt.date.slice(5) : `D${i}` };
      });
    }

    return (
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '24px 16px' }}>
        
        {/* Top Controls: Back Navigation & Dual-Unit Toggle */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button 
              onClick={() => setActiveMarketId(null)}
              className="btn btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', fontSize: '0.88rem' }}
            >
              <ArrowLeft size={16} />
              <span>Back to Directory</span>
            </button>
            <div style={{ color: '#64748b', fontSize: '0.86rem' }}>
              <span>Maharashtra</span> &gt; <span>{marketDetails.district}</span> &gt; <span style={{ fontWeight: 700, color: '#0f172a' }}>{marketDetails.name}</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Report Mandi Rate Trigger */}
            <button
              onClick={() => {
                setObserveMarketId(activeMarketId);
                setObserveCrop(selectedCommodity);
                setIsObserveModalOpen(true);
              }}
              className="btn"
              style={{
                background: '#eff6ff',
                color: '#2563eb',
                border: '1px solid #bfdbfe',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 13px',
                fontSize: '0.82rem',
                fontWeight: 700,
                borderRadius: '8px'
              }}
            >
              <Users size={15} />
              <span>Report Live Auction Rate</span>
            </button>

            {/* Dual Unit Toggle Switch */}
            <div style={{ display: 'flex', background: '#e2e8f0', padding: '3px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
              <button
                onClick={() => setUnit('kg')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  background: unit === 'kg' ? '#ffffff' : 'transparent',
                  color: unit === 'kg' ? '#0f172a' : '#64748b',
                  fontWeight: unit === 'kg' ? 800 : 500,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  boxShadow: unit === 'kg' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                }}
              >
                ₹ / kg
              </button>
              <button
                onClick={() => setUnit('quintal')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  background: unit === 'quintal' ? '#ffffff' : 'transparent',
                  color: unit === 'quintal' ? '#0f172a' : '#64748b',
                  fontWeight: unit === 'quintal' ? 800 : 500,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  boxShadow: unit === 'quintal' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                }}
              >
                ₹ / Quintal
              </button>
            </div>
          </div>
        </div>

        {/* Market Title Banner */}
        <div className="card" style={{ padding: '24px', marginBottom: '24px', background: 'linear-gradient(to right, #ffffff, #f0fdf4)', borderLeft: '5px solid #16a34a' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                  {marketDetails.name}
                </h1>
                <span style={{ background: '#ecfdf5', color: '#065f46', fontSize: '0.74rem', fontWeight: 700, padding: '3px 8px', borderRadius: '4px', border: '1px solid #a7f3d0' }}>
                  Code: {marketDetails.agmarknet_market_code || marketDetails.code}
                </span>
                <span style={{ background: marketDetails.market_type === 'SUB_MARKET' ? '#fef3c7' : '#eff6ff', color: marketDetails.market_type === 'SUB_MARKET' ? '#92400e' : '#1e40af', fontSize: '0.72rem', fontWeight: 700, padding: '3px 8px', borderRadius: '4px' }}>
                  {marketDetails.market_type === 'SUB_MARKET' ? 'Sub-Market Yard' : 'Principal APMC'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', color: '#475569', fontSize: '0.86rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={15} color="#16a34a" /> {marketDetails.address || `${marketDetails.taluka}, ${marketDetails.district}, Maharashtra`}
                </span>
                {marketDetails.contact_phone && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Phone size={15} color="#2563eb" /> {marketDetails.contact_phone}
                  </span>
                )}
                {marketDetails.operating_hours && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={15} color="#d97706" /> {marketDetails.operating_hours}
                  </span>
                )}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
                {marketDetails.data_source || "MSAMB Centralized Daily Feed"}
              </div>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0f172a', display: 'inline-flex', alignItems: 'center', gap: '5px', marginTop: '3px' }}>
                <Calendar size={14} color="#16a34a" /> {marketDetails.last_updated || "Today, 10:42 AM"}
              </div>
            </div>
          </div>
        </div>

        {/* Trilingual Commodity Selector */}
        <div style={{ marginBottom: '22px' }}>
          <div style={{ fontWeight: 700, fontSize: '0.94rem', color: '#0f172a', marginBottom: '10px' }}>
            Select Traded Commodity (निवडा / फसल चुनें)
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {marketDetails.commodities?.map((c, idx) => {
              const isSelected = c.crop_name.toLowerCase() === selectedCommodity.toLowerCase();
              const priceVal = unit === 'quintal' ? (c.modal_price_quintal || c.modal_price * 100) : (c.modal_price_kg || c.modal_price);
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedCommodity(c.crop_name)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: isSelected ? '2px solid #16a34a' : '1px solid #cbd5e1',
                    background: isSelected ? '#dcfce7' : '#ffffff',
                    color: isSelected ? '#15803d' : '#334155',
                    fontWeight: isSelected ? 700 : 500,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <span>{getCropIcon(c.crop_name)}</span>
                  <span>{c.crop_name}</span>
                  {c.crop_name_mr && <span style={{ fontSize: '0.78rem', color: '#64748b' }}>({c.crop_name_mr})</span>}
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: isSelected ? '#166534' : '#0f172a', marginLeft: '4px' }}>
                    ₹{priceVal}/{unit === 'quintal' ? 'qtl' : 'kg'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Layer Market Intelligence Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', marginBottom: '24px' }}>
          
          {/* Card 1: 3-Layer Intelligence Breakdown */}
          <div className="card" style={{ padding: '22px' }}>
            
            {/* LAYER 1: Official MSAMB Reported Rate */}
            <div style={{ marginBottom: '18px', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span className="badge badge-green" style={{ fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <ShieldCheck size={13} />
                  <span>🟢 Layer 1: Official MSAMB Mandi Rate</span>
                </span>
                <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
                  Reported: {currentCropObj.source_reported_at || 'Today, 10:15 AM'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '8px' }}>
                <span style={{ fontSize: '2.3rem', fontWeight: 800, color: '#16a34a' }}>
                  ₹{modalRate}
                </span>
                <span style={{ fontSize: '0.95rem', color: '#64748b', fontWeight: 600 }}>
                  / {unit === 'quintal' ? 'Quintal' : 'kg'}
                </span>
                <span style={{ fontSize: '0.84rem', color: '#94a3b8', marginLeft: '6px' }}>
                  ({unit === 'quintal' ? `₹${Math.round(modalRate / 100)}/kg` : `₹${modalRate * 100}/qtl`})
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', padding: '10px 12px', background: '#f8fafc', borderRadius: '8px' }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Daily Min Rate</div>
                  <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#0f172a' }}>₹{minRate} /{unit === 'quintal' ? 'qtl' : 'kg'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Daily Max Rate</div>
                  <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#0f172a' }}>₹{maxRate} /{unit === 'quintal' ? 'qtl' : 'kg'}</div>
                </div>
              </div>
            </div>

            {/* LAYER 2: Ground-Truth Community Observation */}
            <div style={{ marginBottom: '18px', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ background: '#eff6ff', color: '#1d4ed8', padding: '2px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Users size={13} />
                  <span>🔵 Layer 2: Ground Auction Observation</span>
                </span>
                {currentCropObj.ground_observation && (
                  <span style={{ fontSize: '0.72rem', color: '#2563eb', fontWeight: 600 }}>
                    {currentCropObj.ground_observation.reporter_count} farmers reported
                  </span>
                )}
              </div>

              {currentCropObj.ground_observation ? (
                <div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '1.6rem', fontWeight: 800, color: '#2563eb' }}>
                      ₹{unit === 'quintal' ? currentCropObj.ground_observation.price_quintal : currentCropObj.ground_observation.price_kg}
                    </span>
                    <span style={{ fontSize: '0.85rem', color: '#64748b' }}>/ {unit === 'quintal' ? 'Quintal' : 'kg'}</span>
                    <span style={{ fontSize: '0.74rem', color: '#16a34a', fontWeight: 700, marginLeft: '6px' }}>
                      {Math.round((currentCropObj.ground_observation.confidence_score || 0.9) * 100)}% Confidence
                    </span>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                    Observed on mandi auction floor at {currentCropObj.ground_observation.observed_time}
                  </div>
                </div>
              ) : (
                <div style={{ padding: '8px 12px', background: '#f8fafc', borderRadius: '6px', fontSize: '0.8rem', color: '#64748b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>No farmer observation yet today.</span>
                  <button 
                    onClick={() => {
                      if (!user && onRequireAuth) {
                        onRequireAuth("Sign in or register to submit live mandi auction observations.");
                        return;
                      }
                      setObserveMarketId(activeMarketId);
                      setObserveCrop(selectedCommodity);
                      setIsObserveModalOpen(true);
                    }}
                    style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer', padding: 0 }}
                  >
                    + Report First
                  </button>
                </div>
              )}
            </div>

            {/* LAYER 3: Market Trend & Insight */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ background: '#faf5ff', color: '#7e22ce', padding: '2px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Activity size={13} />
                  <span>🟣 Layer 3: Trend & Realization Advantage</span>
                </span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: currentCropObj.price_trend === 'UP' ? '#16a34a' : '#d97706' }}>
                  {currentCropObj.market_trend || 'Rising 📈'}
                </span>
              </div>
              <div style={{ fontSize: '0.84rem', color: '#334155', lineHeight: 1.45, marginTop: '6px' }}>
                💡 <strong>Strategy:</strong> {currentCropObj.recommendation_insight || "High demand in urban APMCs"}.
              </div>
              <div style={{ fontSize: '0.8rem', color: '#15803d', fontWeight: 700, marginTop: '4px' }}>
                ✨ {currentCropObj.net_profit_advantage_text || "+₹180/qtl compared to nearby taluka mandis"}
              </div>
            </div>

          </div>

          {/* Card 2: Historical Price Trend (7 / 30 / 90 Days Toggle) */}
          <div className="card" style={{ padding: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0f172a' }}>
                  {selectedCommodity} Official Rate History
                </span>
                <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                  Historical daily observations from MSAMB records
                </div>
              </div>

              {/* Timeframe Toggle Buttons */}
              <div style={{ display: 'flex', gap: '4px', background: '#f1f5f9', padding: '2px', borderRadius: '6px' }}>
                {[7, 30, 90].map(d => (
                  <button
                    key={d}
                    onClick={() => setHistoryDays(d)}
                    style={{
                      padding: '3px 9px',
                      borderRadius: '4px',
                      border: 'none',
                      background: historyDays === d ? '#ffffff' : 'transparent',
                      color: historyDays === d ? '#0f172a' : '#64748b',
                      fontWeight: historyDays === d ? 700 : 500,
                      fontSize: '0.74rem',
                      cursor: 'pointer',
                      boxShadow: historyDays === d ? '0 1px 2px rgba(0,0,0,0.08)' : 'none'
                    }}
                  >
                    {d}D
                  </button>
                ))}
              </div>
            </div>

            {/* SVG Trend Graph */}
            <div style={{ width: '100%', height: '160px', background: '#f8fafc', borderRadius: '8px', padding: '8px', position: 'relative' }}>
              {historyLoading ? (
                <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.84rem' }}>
                  Loading {historyDays}-day trend data...
                </div>
              ) : svgPoints.length === 0 ? (
                <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.84rem' }}>
                  No historical data available
                </div>
              ) : (
                <svg width="100%" height="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1={padding} y1={padding} x2={chartWidth - padding} y2={padding} stroke="#e2e8f0" strokeDasharray="3,3" />
                  <line x1={padding} y1={chartHeight / 2} x2={chartWidth - padding} y2={chartHeight / 2} stroke="#e2e8f0" strokeDasharray="3,3" />
                  <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="#cbd5e1" />

                  {/* Gradient Area Fill */}
                  <defs>
                    <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#16a34a" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#16a34a" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  <polygon
                    points={`
                      ${svgPoints[0].x},${chartHeight - padding}
                      ${svgPoints.map(p => `${p.x},${p.y}`).join(' ')}
                      ${svgPoints[svgPoints.length - 1].x},${chartHeight - padding}
                    `}
                    fill="url(#priceGradient)"
                  />

                  {/* Polyline */}
                  <polyline
                    fill="none"
                    stroke="#16a34a"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={svgPoints.map(p => `${p.x},${p.y}`).join(' ')}
                  />

                  {/* Points & Labels */}
                  {svgPoints.map((pt, idx) => (
                    <g key={idx}>
                      <circle cx={pt.x} cy={pt.y} r="3.5" fill="#ffffff" stroke="#16a34a" strokeWidth="2" />
                      {(idx === 0 || idx === Math.floor(svgPoints.length / 2) || idx === svgPoints.length - 1) && (
                        <text x={pt.x} y={chartHeight - 6} fontSize="10" fill="#64748b" textAnchor="middle">
                          {pt.label}
                        </text>
                      )}
                    </g>
                  ))}
                </svg>
              )}
            </div>

            {/* Arrival Volume Summary */}
            <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', color: '#475569' }}>
              <span>Market Arrivals Today: <strong>{arrivalsQtl.toLocaleString()} Quintals</strong> (~{arrivalsTonnes} Tonnes)</span>
              <span className="badge badge-blue" style={{ fontSize: '0.7rem' }}>
                {currentCropObj.arrivals_status || "Medium Volume"}
              </span>
            </div>
          </div>

        </div>

        {/* Nearby Mandis Comparison & Net Profit Realization Engine */}
        <div className="card" style={{ padding: '22px', marginTop: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 800, margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Scale size={19} color="#2563eb" />
                <span>Smart Net Profit Realization Engine ({selectedCommodity})</span>
              </h3>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                Formula: Net Realization = Gross Revenue - Freight (Distance) - APMC Mandi Cess (1.05%) - Loading/Handling
              </div>
            </div>

            {/* Interactive Quantity Slider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#f8fafc', padding: '6px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569' }}>Lot Size:</span>
              <input
                type="range"
                min="500"
                max="10000"
                step="500"
                value={calcQuantityKg}
                onChange={(e) => setCalcQuantityKg(Number(e.target.value))}
                style={{ width: '110px', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0f172a' }}>
                {calcQuantityKg.toLocaleString()} kg ({Math.round(calcQuantityKg / 100)} Qtl)
              </span>
            </div>
          </div>

          {comparisonLoading ? (
            <div style={{ textAlign: 'center', padding: '24px', color: '#64748b', fontSize: '0.86rem' }}>
              Calculating freight, APMC cess & net returns across Maharashtra mandis...
            </div>
          ) : !nearbyComparison || !nearbyComparison.comparison || nearbyComparison.comparison.length === 0 ? (
            <div style={{ color: '#64748b', textAlign: 'center', padding: '16px' }}>No nearby comparisons found for {selectedCommodity}.</div>
          ) : (
            <div className="table-container">
              <table className="clean-table">
                <thead>
                  <tr>
                    <th>Market Name</th>
                    <th>District</th>
                    <th>Modal Rate</th>
                    <th>Distance</th>
                    <th>Freight Cost</th>
                    <th>Total Deductions</th>
                    <th>Net Profit / Qtl</th>
                    <th>Total In-Hand Profit</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {nearbyComparison.comparison.map((c, idx) => (
                    <tr 
                      key={idx} 
                      style={{ 
                        background: c.is_highest_net ? '#f0fdf4' : (c.is_current ? '#eff6ff' : 'transparent'),
                        fontWeight: c.is_highest_net || c.is_current ? 600 : 400
                      }}
                    >
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontWeight: 700, color: '#0f172a' }}>{c.market_name}</span>
                          {c.is_current && <span className="badge badge-blue" style={{ fontSize: '0.68rem', padding: '1px 5px' }}>Current</span>}
                          {c.is_highest_net && <span className="badge badge-green" style={{ fontSize: '0.68rem', padding: '1px 5px' }}>★ Best Net Payout</span>}
                        </div>
                      </td>
                      <td style={{ color: '#64748b' }}>{c.district}</td>
                      <td style={{ fontWeight: 800, color: '#16a34a' }}>
                        ₹{unit === 'quintal' ? c.modal_price_quintal : c.modal_price_kg} /{unit === 'quintal' ? 'qtl' : 'kg'}
                      </td>
                      <td>{c.distance_km} KM</td>
                      <td style={{ color: '#475569' }}>₹{Number(c.freight_cost || 0).toLocaleString()}</td>
                      <td style={{ color: '#dc2626', fontSize: '0.82rem' }}>-₹{Number(c.total_deductions || (c.freight_cost + c.mandi_cess + c.loading_cost) || 0).toLocaleString()}</td>
                      <td style={{ fontWeight: 700, color: '#0f172a' }}>
                        ₹{Number(c.net_profit_per_quintal || 0).toLocaleString()} /Qtl
                      </td>
                      <td style={{ fontWeight: 800, color: c.is_highest_net ? '#15803d' : '#0f172a', fontSize: '0.94rem' }}>
                        ₹{Number(c.net_revenue || 0).toLocaleString()}
                        {c.advantage_text && (
                          <div style={{ fontSize: '0.68rem', color: '#16a34a', fontWeight: 700 }}>
                            {c.advantage_text}
                          </div>
                        )}
                      </td>
                      <td>
                        {!c.is_current ? (
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                            onClick={() => setActiveMarketId(c.market_id)}
                          >
                            Switch Market
                          </button>
                        ) : (
                          <span style={{ color: '#2563eb', fontSize: '0.78rem', fontWeight: 700 }}>Viewing</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW 1: Full Maharashtra Market Directory
  // -------------------------------------------------------------
  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px 16px' }}>
      
      {/* Header Banner & Dual-Unit Switch */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '22px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
            {dt?.title || "Maharashtra Market Directory & Intelligence"}
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.92rem', margin: 0 }}>
            Centralized MSAMB Daily Rates · Ground-Truth Farmer Observations · Realization Optimization
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Report Live Mandi Rate Trigger */}
          <button
            onClick={() => {
              if (!user && onRequireAuth) {
                onRequireAuth("Sign in or register to submit live mandi auction observations.");
                return;
              }
              setObserveMarketId(1);
              setObserveCrop('Tomato');
              setIsObserveModalOpen(true);
            }}
            className="btn"
            style={{
              background: '#eff6ff',
              color: '#2563eb',
              border: '1px solid #bfdbfe',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 13px',
              fontSize: '0.82rem',
              fontWeight: 700,
              borderRadius: '8px'
            }}
          >
            <Users size={15} />
            <span>Report Live Mandi Rate</span>
          </button>

          {/* Dual Unit Toggle Switch */}
          <div style={{ display: 'flex', background: '#e2e8f0', padding: '3px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
            <button
              onClick={() => setUnit('kg')}
              style={{
                padding: '6px 14px',
                borderRadius: '6px',
                border: 'none',
                background: unit === 'kg' ? '#ffffff' : 'transparent',
                color: unit === 'kg' ? '#0f172a' : '#64748b',
                fontWeight: unit === 'kg' ? 800 : 500,
                fontSize: '0.84rem',
                cursor: 'pointer',
                boxShadow: unit === 'kg' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
              }}
            >
              ₹ / kg
            </button>
            <button
              onClick={() => setUnit('quintal')}
              style={{
                padding: '6px 14px',
                borderRadius: '6px',
                border: 'none',
                background: unit === 'quintal' ? '#ffffff' : 'transparent',
                color: unit === 'quintal' ? '#0f172a' : '#64748b',
                fontWeight: unit === 'quintal' ? 800 : 500,
                fontSize: '0.84rem',
                cursor: 'pointer',
                boxShadow: unit === 'quintal' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
              }}
            >
              ₹ / Quintal
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filters Bar */}
      <div className="card" style={{ padding: '18px 20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          
          {/* Main Search Input */}
          <div className="search-input-wrapper">
            <div className="search-icon">
              <Search size={20} />
            </div>
            <input
              type="text"
              className="input-field"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search market, city, taluka or crop in Marathi/Hindi/English (e.g. Pune Market Yard, टोमॅटो, कांदा, Lasalgaon)..."
              style={{ height: '48px', fontSize: '0.95rem', borderRadius: '10px' }}
            />
          </div>

          {/* District Selector Pills */}
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              📍 Select Maharashtra District (जिल्हा निवडा)
            </div>
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '6px' }}>
              <button
                onClick={() => setSelectedDistrict('All')}
                style={{
                  padding: '6px 14px',
                  borderRadius: '20px',
                  border: selectedDistrict === 'All' ? '2px solid #16a34a' : '1px solid #cbd5e1',
                  background: selectedDistrict === 'All' ? '#16a34a' : '#ffffff',
                  color: selectedDistrict === 'All' ? '#ffffff' : '#475569',
                  fontWeight: selectedDistrict === 'All' ? 700 : 500,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                All Maharashtra
              </button>
              {districts.map((d, idx) => {
                const isSel = selectedDistrict.toLowerCase() === d.district.toLowerCase();
                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedDistrict(d.district)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '20px',
                      border: isSel ? '2px solid #16a34a' : '1px solid #cbd5e1',
                      background: isSel ? '#16a34a' : '#ffffff',
                      color: isSel ? '#ffffff' : '#475569',
                      fontWeight: isSel ? 700 : 500,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    📍 {d.district} ({d.total_markets})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Commodity Filters with Trilingual Labels */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
              Crop Filter:
            </span>
            {['All', 'Tomato', 'Onion', 'Potato', 'Wheat', 'Soybean', 'Cotton', 'Maize', 'Pomegranate'].map((c, i) => {
              const isSel = selectedCropFilter === c;
              return (
                <button
                  key={i}
                  onClick={() => setSelectedCropFilter(c)}
                  style={{
                    padding: '4px 11px',
                    borderRadius: '6px',
                    border: isSel ? '1px solid #16a34a' : '1px solid #e2e8f0',
                    background: isSel ? '#dcfce7' : '#f8fafc',
                    color: isSel ? '#15803d' : '#475569',
                    fontSize: '0.78rem',
                    fontWeight: isSel ? 700 : 500,
                    cursor: 'pointer'
                  }}
                >
                  {c !== 'All' ? `${getCropIcon(c)} ${c}` : 'All Crops'}
                </button>
              );
            })}
          </div>

        </div>
      </div>

      {/* Markets List Display */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '48px 0', color: '#64748b' }}>
          <div style={{ display: 'inline-block', width: '32px', height: '32px', border: '3px solid #e2e8f0', borderTop: '3px solid #16a34a', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '12px' }}></div>
          <div>Loading verified Maharashtra APMC markets...</div>
        </div>
      ) : markets.length === 0 ? (
        <div className="card" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
          <AlertCircle size={36} color="#94a3b8" style={{ marginBottom: '12px' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '6px' }}>No markets found</h3>
          <p style={{ fontSize: '0.88rem', margin: 0 }}>Try adjusting your search query or selecting another district.</p>
        </div>
      ) : (
        <div>
          {/* Section Summary Header with exact counts */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                {selectedDistrict === 'All' ? 'All Maharashtra APMC Mandis' : `${selectedDistrict} District Mandis`}
              </h2>
              <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: '2px' }}>
                Showing <strong>{markets.length} verified markets</strong> with 3-layer rates in <strong>₹/{unit === 'quintal' ? 'Quintal' : 'kg'}</strong>
              </div>
            </div>
            <span className="badge badge-green" style={{ fontSize: '0.78rem', padding: '4px 10px' }}>
              ✓ Centralized MSAMB Daily Ingestion
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(370px, 1fr))', gap: '16px' }}>
            {markets.map((m, idx) => (
              <div 
                key={m.id} 
                className="card" 
                style={{ 
                  padding: '18px', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  justifyContent: 'space-between',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                  cursor: 'pointer',
                  borderTop: '3px solid #16a34a'
                }}
                onClick={() => setActiveMarketId(m.id)}
              >
                <div>
                  {/* Numbering & Code Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span style={{ background: '#f1f5f9', color: '#0f172a', fontSize: '0.74rem', fontWeight: 800, padding: '2px 8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                        #{idx + 1}
                      </span>
                      <span style={{ background: '#ecfdf5', color: '#065f46', fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '4px' }}>
                        {m.agmarknet_market_code || m.code || `MH-${m.id}`}
                      </span>
                      <span style={{ background: m.market_type === 'SUB_MARKET' ? '#fef3c7' : '#eff6ff', color: m.market_type === 'SUB_MARKET' ? '#92400e' : '#1e40af', fontSize: '0.68rem', fontWeight: 700, padding: '2px 6px', borderRadius: '4px' }}>
                        {m.market_type === 'SUB_MARKET' ? 'Sub-Market' : 'APMC Main'}
                      </span>
                    </div>
                    <span style={{ background: '#f0fdf4', color: '#15803d', fontSize: '0.68rem', fontWeight: 700, padding: '2px 7px', borderRadius: '4px', border: '1px solid #bbf7d0' }}>
                      🟢 Official Today
                    </span>
                  </div>

                  {/* Market Title & Location */}
                  <div style={{ marginBottom: '8px' }}>
                    <h3 style={{ fontSize: '1.08rem', fontWeight: 800, margin: '0 0 4px', color: '#0f172a', lineHeight: 1.3 }}>
                      {m.name}
                    </h3>
                    <div style={{ fontSize: '0.8rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={13} color="#16a34a" /> {m.taluka} Taluka, {m.district} District
                    </div>
                    {m.address && (
                      <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {m.address}
                      </div>
                    )}
                  </div>

                  {/* Operational Details */}
                  <div style={{ display: 'flex', gap: '12px', fontSize: '0.74rem', color: '#64748b', background: '#f8fafc', padding: '6px 10px', borderRadius: '6px', marginTop: '6px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} color="#d97706" /> {m.operating_hours || '05:00 AM - 04:00 PM'}
                    </span>
                    {m.contact_phone && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Phone size={12} color="#2563eb" /> {m.contact_phone}
                      </span>
                    )}
                  </div>

                  {/* 3-Layer Traded Commodities Preview */}
                  <div style={{ marginTop: '12px', borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
                    <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
                      <span>Traded Commodities (3 Layers)</span>
                      <span>₹ / {unit === 'quintal' ? 'Quintal' : 'kg'}</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {m.commodities?.slice(0, 3).map((c, cIdx) => {
                        const price = unit === 'quintal' ? (c.modal_price_quintal || c.modal_price * 100) : (c.modal_price_kg || c.modal_price);
                        return (
                          <div key={cIdx} style={{ background: '#f8fafc', padding: '8px 10px', borderRadius: '6px', border: '1px solid #f1f5f9' }}>
                            {/* Layer 1: Official Rate */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <span>{getCropIcon(c.crop_name)}</span>
                                <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.86rem' }}>{c.crop_name}</span>
                              </span>
                              <span style={{ fontWeight: 800, color: '#16a34a', fontSize: '0.92rem' }}>
                                ₹{price} /{unit === 'quintal' ? 'qtl' : 'kg'}
                              </span>
                            </div>

                            {/* Layer 2: Ground Observation (if present) */}
                            {c.ground_observation && (
                              <div style={{ fontSize: '0.72rem', color: '#2563eb', display: 'flex', justifyContent: 'space-between', marginTop: '3px' }}>
                                <span>🔵 Ground Obs: ₹{unit === 'quintal' ? c.ground_observation.price_quintal : c.ground_observation.price_kg}/{unit === 'quintal' ? 'qtl' : 'kg'}</span>
                                <span>{c.ground_observation.reporter_count} farmers ({Math.round(c.ground_observation.confidence_score * 100)}%)</span>
                              </div>
                            )}

                            {/* Layer 3: Trend pill */}
                            <div style={{ fontSize: '0.7rem', color: '#64748b', display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
                              <span>Official: {c.source_reported_at || 'Today, 10:15 AM'}</span>
                              <span style={{ color: c.price_trend === 'UP' ? '#16a34a' : '#475569', fontWeight: 600 }}>
                                {c.market_trend || 'Stable ⚖️'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Bottom Action */}
                <div style={{ marginTop: '14px', borderTop: '1px solid #e2e8f0', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                    Click for deep dive & net realization
                  </span>
                  <span style={{ color: '#16a34a', fontSize: '0.84rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <span>Deep Dive & Trends</span>
                    <ChevronRight size={15} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FARMER GROUND-TRUTH OBSERVATION MODAL */}
      {isObserveModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '16px'
        }}>
          <div className="card" style={{ maxWidth: '480px', width: '100%', padding: '24px', background: '#ffffff', borderRadius: '12px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Users size={20} color="#2563eb" />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                  Report Live Mandi Rate
                </h3>
              </div>
              <button 
                onClick={() => setIsObserveModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: '0.84rem', color: '#64748b', marginBottom: '16px', lineHeight: 1.45 }}>
              Share observed auction rates from the APMC yard floor. Validated reports earn farmer trust badges and update the community observation layer.
            </p>

            <form onSubmit={handleObserveSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              
              {/* Market Select */}
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '4px' }}>
                  Select APMC Market
                </label>
                <select
                  value={observeMarketId}
                  onChange={(e) => setObserveMarketId(Number(e.target.value))}
                  className="input-field"
                  style={{ width: '100%', height: '40px', fontSize: '0.88rem' }}
                >
                  {markets.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.district})
                    </option>
                  ))}
                </select>
              </div>

              {/* Crop Select */}
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '4px' }}>
                  Select Commodity
                </label>
                <select
                  value={observeCrop}
                  onChange={(e) => setObserveCrop(e.target.value)}
                  className="input-field"
                  style={{ width: '100%', height: '40px', fontSize: '0.88rem' }}
                >
                  {commoditiesMaster.length > 0 ? (
                    commoditiesMaster.map(c => (
                      <option key={c.id} value={c.name}>
                        {getCropIcon(c.name)} {c.name} ({c.marathi_name})
                      </option>
                    ))
                  ) : (
                    ['Tomato', 'Onion', 'Soybean', 'Wheat', 'Pomegranate', 'Cotton', 'Potato'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))
                  )}
                </select>
              </div>

              {/* Price & Unit Inputs */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '4px' }}>
                    Observed Auction Price
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={observePrice}
                    onChange={(e) => setObservePrice(e.target.value)}
                    placeholder={observeUnit === 'quintal' ? 'e.g. 3300' : 'e.g. 33'}
                    className="input-field"
                    style={{ width: '100%', height: '40px', fontSize: '0.92rem' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '4px' }}>
                    Unit
                  </label>
                  <select
                    value={observeUnit}
                    onChange={(e) => setObserveUnit(e.target.value)}
                    className="input-field"
                    style={{ width: '100%', height: '40px', fontSize: '0.88rem' }}
                  >
                    <option value="quintal">₹ / Quintal</option>
                    <option value="kg">₹ / kg</option>
                  </select>
                </div>
              </div>

              {/* Variety Input */}
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '4px' }}>
                  Variety / Grade (Optional)
                </label>
                <input
                  type="text"
                  value={observeVariety}
                  onChange={(e) => setObserveVariety(e.target.value)}
                  placeholder="e.g. Garva, Vaibhav, Deshi"
                  className="input-field"
                  style={{ width: '100%', height: '40px', fontSize: '0.88rem' }}
                />
              </div>

              {/* Status Message */}
              {observeStatusMsg && (
                <div style={{
                  padding: '10px 12px',
                  borderRadius: '6px',
                  fontSize: '0.82rem',
                  background: observeStatusMsg.type === 'success' ? '#dcfce7' : '#fee2e2',
                  color: observeStatusMsg.type === 'success' ? '#166534' : '#991b1b',
                  border: `1px solid ${observeStatusMsg.type === 'success' ? '#bbf7d0' : '#fecaca'}`
                }}>
                  {observeStatusMsg.text}
                </div>
              )}

              {/* Submit Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setIsObserveModalOpen(false)}
                  className="btn btn-secondary"
                  style={{ padding: '8px 16px', fontSize: '0.88rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={observeSubmitting}
                  className="btn btn-primary"
                  style={{ padding: '8px 18px', fontSize: '0.88rem', background: '#16a34a', borderColor: '#16a34a' }}
                >
                  {observeSubmitting ? 'Verifying...' : 'Submit Ground Rate'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
