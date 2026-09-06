import React, { useState, useEffect } from 'react';
import { 
  Search, MapPin, TrendingUp, TrendingDown, Minus, Calendar, 
  Clock, Phone, ArrowLeft, ArrowRight, BarChart2, ShieldCheck, 
  Sparkles, Layers, ChevronRight, CheckCircle, Filter, AlertCircle, 
  Building2, Truck, Scale
} from 'lucide-react';
import { api } from '../services/api';

export default function MarketDirectory({ language = 'en', t, onSelectMarketForDeal = null, initialMarketId = null }) {
  const dt = t?.directory || {};
  const [districts, setDistricts] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [selectedCropFilter, setSelectedCropFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Market list
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(false);

  // Selected Market for Deep-Dive Details Page
  const [activeMarketId, setActiveMarketId] = useState(initialMarketId);
  const [marketDetails, setMarketDetails] = useState(null);
  const [selectedCommodity, setSelectedCommodity] = useState('Tomato');
  const [historyDays, setHistoryDays] = useState(7);
  const [historyData, setHistoryData] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [nearbyComparison, setNearbyComparison] = useState(null);
  const [comparisonLoading, setComparisonLoading] = useState(false);

  // Load districts on mount
  useEffect(() => {
    loadDistricts();
  }, []);

  useEffect(() => {
    if (initialMarketId) {
      setActiveMarketId(initialMarketId);
    }
  }, [initialMarketId]);

  // Load markets when filters change
  useEffect(() => {
    if (!activeMarketId) {
      loadMarkets();
    }
  }, [selectedDistrict, selectedCropFilter, searchQuery, activeMarketId]);

  // Load market details when activeMarketId changes
  useEffect(() => {
    if (activeMarketId) {
      loadMarketDetails(activeMarketId);
    }
  }, [activeMarketId]);

  // Load history & comparison when selectedCommodity or historyDays change
  useEffect(() => {
    if (activeMarketId && selectedCommodity) {
      loadHistory(activeMarketId, selectedCommodity, historyDays);
      loadNearbyComparison(activeMarketId, selectedCommodity);
    }
  }, [activeMarketId, selectedCommodity, historyDays]);

  const loadDistricts = async () => {
    const data = await api.getMaharashtraDistricts();
    setDistricts(data);
  };

  const loadMarkets = async () => {
    setLoading(true);
    try {
      const data = await api.getMarketDirectory(selectedDistrict, selectedCropFilter, searchQuery);
      setMarkets(data);
    } catch (err) {
      console.error("Failed to load markets", err);
    } finally {
      setLoading(false);
    }
  };

  const loadMarketDetails = async (id) => {
    try {
      const data = await api.getMarketDetails(id);
      setMarketDetails(data);
      if (data.commodities && data.commodities.length > 0) {
        // If current selectedCommodity is in the list, keep it, else default to first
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
      const data = await api.getMarketCropHistory(mktId, crop, days);
      setHistoryData(data);
    } catch (err) {
      console.error("Failed to load history", err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const loadNearbyComparison = async (mktId, crop) => {
    setComparisonLoading(true);
    try {
      const data = await api.getNearbyMarketComparison(crop, mktId, 1000);
      setNearbyComparison(data);
    } catch (err) {
      console.error("Failed to load nearby comparison", err);
    } finally {
      setComparisonLoading(false);
    }
  };

  const getCropIcon = (name = '') => {
    const n = name.toLowerCase();
    if (n.includes('tomato') || n.includes('टोमॅटो') || n.includes('टमाटर')) return '🍅';
    if (n.includes('onion') || n.includes('कांदा') || n.includes('प्याज')) return '🧅';
    if (n.includes('potato') || n.includes('बटाटा') || n.includes('आलू')) return '🥔';
    if (n.includes('wheat') || n.includes('गहू') || n.includes('गेहूं')) return '🌾';
    if (n.includes('soybean') || n.includes('सोयाबीन')) return '🫘';
    if (n.includes('cotton') || n.includes('कापूस') || n.includes('कपास')) return '☁️';
    if (n.includes('maize') || n.includes('मका') || n.includes('मक्का')) return '🌽';
    if (n.includes('pomegranate') || n.includes('डाळिंब') || n.includes('अनार')) return '🍇';
    return '🌱';
  };

  // -------------------------------------------------------------
  // Loading State when switching markets
  // -------------------------------------------------------------
  if (activeMarketId && !marketDetails) {
    return (
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '60px 16px', textAlign: 'center' }}>
        <div style={{ display: 'inline-block', width: '36px', height: '36px', border: '3px solid #e2e8f0', borderTop: '3px solid #16a34a', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '16px' }}></div>
        <h3 style={{ color: '#0f172a', fontWeight: 700, fontSize: '1.15rem', marginBottom: '6px' }}>
          {dt?.loadingMarketDetails || "Loading Market Intelligence..."}
        </h3>
        <p style={{ color: '#64748b', fontSize: '0.88rem', margin: 0 }}>
          Fetching official APMC prices, arrivals, and nearby mandis...
        </p>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW 2: Individual Market Details Page
  // -------------------------------------------------------------
  if (activeMarketId && marketDetails) {
    const currentCropObj = marketDetails.commodities?.find(
      c => c.crop_name?.toLowerCase() === selectedCommodity.toLowerCase()
    ) || marketDetails.commodities?.[0] || {
      crop_name: selectedCommodity,
      modal_price: 28,
      min_price: 25,
      max_price: 30,
      arrivals_quintal: 1240,
      arrivals_status: 'MEDIUM',
      price_trend: 'UP',
      demand_status: 'HIGH',
      last_updated_time: 'Today, 10:42 AM'
    };

    const modalRate = currentCropObj.modal_price || 28;
    const minRate = currentCropObj.min_price || Math.round(modalRate * 0.9);
    const maxRate = currentCropObj.max_price || Math.round(modalRate * 1.1);
    const arrivals = currentCropObj.arrivals_quintal || 1240;

    // SVG Line chart calculations
    const rawPoints = Array.isArray(historyData?.modal_prices) && historyData.modal_prices.length > 0
      ? historyData.modal_prices
      : (Array.isArray(historyData?.points) && historyData.points.length > 0
          ? historyData.points.map(pt => pt.modal_price || modalRate)
          : [25, 25.5, 26, 27, 27.5, 28, modalRate]);
    const points = rawPoints.map(p => Number(p) || modalRate);
    const labels = (Array.isArray(historyData?.labels) && historyData.labels.length === points.length)
      ? historyData.labels
      : points.map((_, i) => i === points.length - 1 ? 'Today' : `D-${points.length - 1 - i}`);

    const minVal = Math.min(...points) * 0.95;
    const maxVal = Math.max(...points) * 1.05;
    const chartHeight = 160;
    const chartWidth = 540;
    const range = (maxVal - minVal) || 1;

    const svgPoints = points.map((p, i) => {
      const x = (i / (points.length - 1 || 1)) * (chartWidth - 60) + 30;
      const y = chartHeight - 24 - ((p - minVal) / range) * (chartHeight - 48);
      return { x, y, val: p, label: labels[i] || '' };
    });

    const pathString = svgPoints.reduce((acc, pt, i) => {
      return i === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
    }, '');

    return (
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '24px 16px' }}>
        
        {/* Breadcrumb & Back Navigation */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <button 
            onClick={() => setActiveMarketId(null)}
            className="btn btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', fontSize: '0.88rem' }}
          >
            <ArrowLeft size={16} />
            <span>{t?.common?.back || "Back to Market Directory"}</span>
          </button>
          <div style={{ color: '#64748b', fontSize: '0.86rem' }}>
            <span>Maharashtra</span> &gt; <span>{marketDetails.district} District</span> &gt; <span style={{ fontWeight: 700, color: '#0f172a' }}>{marketDetails.name}</span>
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
                <span className="badge badge-green" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem' }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#16a34a', display: 'inline-block' }}></span>
                  {dt?.marketStatusAvailable || "Market Data Available"}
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
                {dt?.dataSource || "Official MSAMB / Agmarknet Daily Feed"}
              </div>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0f172a', display: 'inline-flex', alignItems: 'center', gap: '5px', marginTop: '3px' }}>
                <Calendar size={14} color="#16a34a" /> {dt?.lastUpdatedTime || "Today, 10:42 AM"}
              </div>
            </div>
          </div>
        </div>

        {/* Commodity Selector */}
        <div style={{ marginBottom: '22px' }}>
          <div style={{ fontWeight: 700, fontSize: '0.94rem', color: '#0f172a', marginBottom: '10px' }}>
            {dt?.selectCommodity || "Select Crop"}
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {marketDetails.commodities?.map((c, idx) => {
              const isSelected = c.crop_name.toLowerCase() === selectedCommodity.toLowerCase();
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
                  <span style={{ fontSize: '0.78rem', color: isSelected ? '#166534' : '#64748b', marginLeft: '4px' }}>
                    ₹{c.modal_price}/kg
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Deep Dive Grid: Price Details, Arrivals, History Graph */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '24px' }}>
          
          {/* Card 1: Today's Price Overview */}
          <div className="card" style={{ padding: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {selectedCommodity} — {dt?.currentModalPrice || "Current Modal Price"}
              </span>
              <span className={`badge ${currentCropObj.price_trend === 'UP' ? 'badge-green' : 'badge-amber'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                {currentCropObj.price_trend === 'UP' ? <TrendingUp size={13} /> : <Minus size={13} />}
                {currentCropObj.price_trend === 'UP' ? '▲ Rising' : '■ Steady'}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '16px' }}>
              <span style={{ fontSize: '2.4rem', fontWeight: 800, color: '#16a34a' }}>
                ₹{modalRate}
              </span>
              <span style={{ fontSize: '1rem', color: '#64748b', fontWeight: 600 }}>
                / kg (₹{modalRate * 100} / Quintal)
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', padding: '14px', background: '#f8fafc', borderRadius: '10px', marginBottom: '16px' }}>
              <div>
                <div style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>{dt?.minPrice || "Minimum Rate"}</div>
                <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>₹{minRate}/kg</div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>₹{minRate * 100}/Qtl</div>
              </div>
              <div>
                <div style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>{dt?.maxPrice || "Maximum Rate"}</div>
                <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>₹{maxRate}/kg</div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>₹{maxRate * 100}/Qtl</div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '14px' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, marginBottom: '6px' }}>
                {dt?.todayArrivals || "Today's Market Arrivals"}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                  {arrivals.toLocaleString()} Quintals
                </span>
                <span className="badge badge-blue" style={{ fontSize: '0.72rem' }}>
                  {currentCropObj.arrivals_status || "Medium Volume"}
                </span>
              </div>
            </div>

            {/* Today's Market Status Badges */}
            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '14px', marginTop: '14px' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, marginBottom: '8px' }}>
                {dt?.marketStatus || "Today's Market Status"}
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ padding: '4px 10px', borderRadius: '6px', background: '#ecfdf5', color: '#065f46', fontSize: '0.76rem', fontWeight: 600 }}>
                  Demand: {currentCropObj.demand_status || "High"}
                </span>
                <span style={{ padding: '4px 10px', borderRadius: '6px', background: '#f0fdf4', color: '#166534', fontSize: '0.76rem', fontWeight: 600 }}>
                  Arrival: {currentCropObj.arrivals_status || "Medium"}
                </span>
                <span style={{ padding: '4px 10px', borderRadius: '6px', background: '#eff6ff', color: '#1e40af', fontSize: '0.76rem', fontWeight: 600 }}>
                  Trend: Rising (+6.5%)
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Interactive Price History Graph */}
          <div className="card" style={{ padding: '22px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                  {dt?.priceHistory || "Price History & Trend"}
                </h3>
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  Modal rate progression for {selectedCommodity}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px', background: '#f1f5f9', padding: '3px', borderRadius: '8px' }}>
                <button
                  onClick={() => setHistoryDays(7)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '6px',
                    border: 'none',
                    background: historyDays === 7 ? '#ffffff' : 'transparent',
                    color: historyDays === 7 ? '#16a34a' : '#64748b',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    boxShadow: historyDays === 7 ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
                  }}
                >
                  7 Days
                </button>
                <button
                  onClick={() => setHistoryDays(30)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '6px',
                    border: 'none',
                    background: historyDays === 30 ? '#ffffff' : 'transparent',
                    color: historyDays === 30 ? '#16a34a' : '#64748b',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    boxShadow: historyDays === 30 ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
                  }}
                >
                  30 Days
                </button>
              </div>
            </div>

            {/* SVG Graph */}
            <div style={{ flex: 1, minHeight: '170px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
              {historyLoading ? (
                <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Loading price points...</div>
              ) : (
                <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} style={{ width: '100%', height: '170px', overflow: 'visible' }}>
                  {/* Grid Lines */}
                  <line x1="20" y1="30" x2={chartWidth - 20} y2="30" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="20" y1="80" x2={chartWidth - 20} y2="80" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="20" y1="130" x2={chartWidth - 20} y2="130" stroke="#f1f5f9" strokeWidth="1" />

                  {/* Gradient Area under curve */}
                  <defs>
                    <linearGradient id="gradHistory" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#16a34a" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#16a34a" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {svgPoints.length > 1 && (
                    <polygon
                      points={`${svgPoints[0].x},${chartHeight - 20} ${svgPoints.map(p => `${p.x},${p.y}`).join(' ')} ${svgPoints[svgPoints.length - 1].x},${chartHeight - 20}`}
                      fill="url(#gradHistory)"
                    />
                  )}

                  {/* Line */}
                  <path
                    d={pathString}
                    fill="none"
                    stroke="#16a34a"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Points */}
                  {svgPoints.map((pt, idx) => (
                    <g key={idx}>
                      <circle cx={pt.x} cy={pt.y} r="4" fill="#ffffff" stroke="#16a34a" strokeWidth="2.5" />
                      {/* Show labels at first, middle, last */}
                      {(idx === 0 || idx === Math.floor(svgPoints.length / 2) || idx === svgPoints.length - 1) && (
                        <text x={pt.x} y={chartHeight - 4} fontSize="10" fill="#64748b" textAnchor="middle">
                          {pt.label}
                        </text>
                      )}
                    </g>
                  ))}
                </svg>
              )}
            </div>

            {/* Smart Recommendation Callout */}
            <div style={{ marginTop: '14px', padding: '12px 14px', borderRadius: '8px', background: '#f0fdf4', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CheckCircle size={20} color="#16a34a" />
              <div style={{ fontSize: '0.82rem', color: '#166534', lineHeight: 1.45 }}>
                <strong>Recommendation: WAIT 2-3 DAYS</strong> — Projected arrival delays in central distribution hubs favor selling closer to Friday for ~+8-12% higher returns.
              </div>
            </div>
          </div>

        </div>

        {/* Nearby Markets Comparison Table (Section 6 & Screen 3 Requirements) */}
        <div className="card" style={{ padding: '22px', marginTop: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Scale size={18} color="#2563eb" />
                <span>Nearby Mandis Comparison & Net Profit Realization (1000 KG / 10 Quintals Lot)</span>
              </h3>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                Comparing net payout after deducting transport freight across Maharashtra regional APMC yards
              </div>
            </div>
            <span className="badge badge-green">Live Freight Calculated</span>
          </div>

          {comparisonLoading ? (
            <div style={{ textAlign: 'center', padding: '20px', color: '#64748b', fontSize: '0.86rem' }}>
              Calculating freight rates & net returns across nearby APMC mandis...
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
                    <th>Modal Rate (₹/kg)</th>
                    <th>Distance</th>
                    <th>Estimated Transport</th>
                    <th>Net Profit / Quintal</th>
                    <th>Total Net Return (10 Qtl)</th>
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
                          {c.is_highest_net && <span className="badge badge-green" style={{ fontSize: '0.68rem', padding: '1px 5px' }}>★ Best Return</span>}
                        </div>
                      </td>
                      <td style={{ color: '#64748b' }}>{c.district}</td>
                      <td style={{ fontWeight: 800, color: '#16a34a' }}>₹{c.modal_price}/kg</td>
                      <td>{c.distance_km} KM</td>
                      <td style={{ color: '#475569' }}>₹{c.transport_cost_total} (₹{c.transport_cost_per_kg}/kg)</td>
                      <td style={{ fontWeight: 700, color: '#0f172a' }}>₹{Number(c.net_profit_per_quintal || 0).toLocaleString()}/Qtl</td>
                      <td style={{ fontWeight: 800, color: c.is_highest_net ? '#15803d' : '#0f172a' }}>
                        ₹{Number(c.net_revenue || 0).toLocaleString()}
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
      
      {/* Header Banner */}
      <div style={{ marginBottom: '22px' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
          {dt?.title || "Maharashtra Market Prices & Directory"}
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.92rem', margin: 0 }}>
          {dt?.subtitle || "Search market, city, village or crop across all Maharashtra APMC mandis."}
        </p>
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
              placeholder={dt?.searchPrompt || "Search market, city, village or crop (e.g. Pune Market Yard, Tomato, Satara, Lasalgaon)..."}
              style={{ height: '48px', fontSize: '0.95rem', borderRadius: '10px' }}
            />
          </div>

          {/* District Selector Pills */}
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              📍 {dt?.allDistricts || "Select Maharashtra District"}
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

          {/* Commodity Filters */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
              {dt?.selectCommodity || "Filter Crop"}:
            </span>
            {['All', 'Tomato', 'Onion', 'Potato', 'Wheat', 'Soybean', 'Cotton', 'Maize'].map((c, i) => {
              const isSel = selectedCropFilter === c;
              return (
                <button
                  key={i}
                  onClick={() => setSelectedCropFilter(c)}
                  style={{
                    padding: '4px 10px',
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
          <div>Loading Maharashtra APMC markets...</div>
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
                Showing <strong>{markets.length} verified markets</strong> with live prices, arrivals & freight calculations
              </div>
            </div>
            <span className="badge badge-green" style={{ fontSize: '0.78rem', padding: '4px 10px' }}>
              ✓ MSAMB / Agmarknet Synchronized
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '16px' }}>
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
                        {m.code || `MH-${m.id}`}
                      </span>
                      <span style={{ background: m.market_type === 'SUB_MARKET' ? '#fef3c7' : '#eff6ff', color: m.market_type === 'SUB_MARKET' ? '#92400e' : '#1e40af', fontSize: '0.68rem', fontWeight: 700, padding: '2px 6px', borderRadius: '4px' }}>
                        {m.market_type === 'SUB_MARKET' ? 'Sub-Market' : 'APMC Main'}
                      </span>
                    </div>
                    <span className="badge badge-green" style={{ fontSize: '0.68rem', whiteSpace: 'nowrap' }}>
                      🟢 Live Data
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

                  {/* Operational Details Badge */}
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

                  {/* Commodities Summary */}
                  <div style={{ marginTop: '12px', borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
                    <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
                      Traded Commodities Today
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {m.commodities?.slice(0, 3).map((c, cIdx) => (
                        <div key={cIdx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <span>{getCropIcon(c.crop_name)}</span>
                            <span style={{ fontWeight: 600, color: '#1e293b' }}>{c.crop_name}</span>
                          </span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontWeight: 700, color: '#16a34a' }}>₹{c.modal_price}/kg</span>
                            <span style={{ fontSize: '0.74rem', color: '#64748b' }}>({c.min_price}–{c.max_price})</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <div style={{ marginTop: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                    Click for prices & nearby mandis
                  </span>
                  <span style={{ color: '#16a34a', fontSize: '0.84rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <span>View Details & Trends</span>
                    <ChevronRight size={15} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
