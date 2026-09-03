import React, { useState, useEffect } from 'react';
import { 
  CloudSun, TrendingUp, Sparkles, Plus, CheckCircle, ShieldCheck, 
  Truck, ArrowRight, Camera, DollarSign, MapPin, Scale, MessageSquare, AlertCircle, RefreshCw
} from 'lucide-react';
import { api } from '../services/api';

export default function FarmerView({ t, language }) {
  const [crops, setCrops] = useState([]);
  const [marketPrices, setMarketPrices] = useState([]);
  const [aiPrediction, setAiPrediction] = useState(null);
  const [bestMarket, setBestMarket] = useState(null);
  const [matchedBuyers, setMatchedBuyers] = useState([]);
  const [offers, setOffers] = useState([]);
  const [orders, setOrders] = useState([]);
  
  // Selected Crop for discovery
  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [selectedLotQuantity, setSelectedLotQuantity] = useState(500);

  // Modals & States
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCropName, setNewCropName] = useState('Tomato');
  const [newCropQty, setNewCropQty] = useState(500);
  const [newCropPrice, setNewCropPrice] = useState(30);
  const [newCropVariety, setNewCropVariety] = useState('Vaibhav Red');
  const [aiQualityScanning, setAiQualityScanning] = useState(false);
  const [aiQualityResult, setAiQualityResult] = useState(null);

  // Negotiation State
  const [activeNegotiateOffer, setActiveNegotiateOffer] = useState(null);
  const [counterPrice, setCounterPrice] = useState('');

  // Active Order Tracking Filter
  const [activeOrder, setActiveOrder] = useState(null);

  useEffect(() => {
    loadData();
  }, [selectedCrop, selectedLotQuantity]);

  const loadData = async () => {
    const cropsData = await api.getCrops(1);
    setCrops(cropsData);

    const pricesData = await api.getMarketPrices(selectedCrop);
    setMarketPrices(pricesData);

    const predictionData = await api.getAiPrediction(selectedCrop, 'Pune');
    setAiPrediction(predictionData);

    const bestMktData = await api.getBestMarket(selectedCrop, selectedLotQuantity, 'Pune');
    setBestMarket(bestMktData);

    const buyersData = await api.getMatchedBuyers(1);
    setMatchedBuyers(buyersData);

    const offersData = await api.getFarmerOffers(1);
    setOffers(offersData);

    const ordersData = await api.getOrders(1, 'farmer');
    setOrders(ordersData);
    if (ordersData.length > 0) setActiveOrder(ordersData[0]);
  };

  const handleAiScan = () => {
    setAiQualityScanning(true);
    setTimeout(() => {
      setAiQualityScanning(false);
      setAiQualityResult({
        estimated_grade: 'Grade A',
        confidence_pct: 92.4,
        attributes: {
          color_uniformity: '94% Red Ripeness',
          surface_defects: '0.5% (Very Low)',
          firmness: 'Optimal (Export Standard)'
        }
      });
    }, 1200);
  };

  const handleAddCropSubmit = async (e) => {
    e.preventDefault();
    await api.addCrop({
      farmer_id: 1,
      name: newCropName,
      variety: newCropVariety,
      quantity_kg: Number(newCropQty),
      expected_price_per_kg: Number(newCropPrice),
      location: 'Baramati Farm, Pune'
    });
    setShowAddModal(false);
    setAiQualityResult(null);
    loadData();
  };

  const handleAcceptOffer = async (offerId) => {
    await api.acceptOffer(offerId);
    alert("Deal confirmed! Order created and Buyer has locked funds in Escrow.");
    loadData();
  };

  const handleSendCounter = async (e) => {
    e.preventDefault();
    if (!counterPrice || !activeNegotiateOffer) return;
    await api.counterOffer(activeNegotiateOffer.id, 1, Number(counterPrice));
    setActiveNegotiateOffer(null);
    setCounterPrice('');
    alert(`Counter offer of ₹${counterPrice}/kg sent to buyer!`);
    loadData();
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Header Banner & Weather Advisory */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        
        {/* Profile & Village Info */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{t.farmer.greeting}</h2>
              <span className="badge-green"><ShieldCheck size={14} /> KYC Verified</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94a3b8', fontSize: '0.85rem' }}>
              <MapPin size={15} color="#10b981" />
              <span>{t.farmer.village} (GPS: 18.15°N, 74.57°E)</span>
            </div>
          </div>
          <button className="btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={18} />
            <span>{t.farmer.addCropBtn}</span>
          </button>
        </div>

        {/* Weather Advisory Card */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CloudSun size={28} color="#f59e0b" />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase' }}>
              {t.farmer.weatherTitle}
            </div>
            <div style={{ fontSize: '0.88rem', color: '#e2e8f0', marginTop: '2px' }}>
              {t.farmer.weatherDesc}
            </div>
          </div>
        </div>

      </div>

      {/* 2. AI Price Recommendation Banner */}
      {aiPrediction && (
        <div className="glass-card" style={{ padding: '20px', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(59, 130, 246, 0.08) 100%)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '14px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 15px rgba(16, 185, 129, 0.4)' }}>
                <Sparkles size={22} color="white" />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#34d399' }}>
                    🤖 {aiPrediction.recommendation}
                  </span>
                  <span className="badge-green">Confidence: 89%</span>
                </div>
                <p style={{ color: '#cbd5e1', fontSize: '0.92rem', margin: '4px 0 0 0', maxWidth: '750px' }}>
                  {aiPrediction.recommendation_reason}
                </p>
              </div>
            </div>

            {/* Quick Price Forecast Boxes */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ background: '#0d1625', padding: '10px 14px', borderRadius: '10px', textAlign: 'center', border: '1px solid #1e3150' }}>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Today's Modal</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#f8fafc' }}>₹{aiPrediction.current_modal_price}/kg</div>
              </div>
              <div style={{ background: '#0d1625', padding: '10px 14px', borderRadius: '10px', textAlign: 'center', border: '1px solid #10b981' }}>
                <div style={{ fontSize: '0.75rem', color: '#34d399' }}>Tomorrow AI</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#34d399' }}>₹{aiPrediction.forecast_1_day.min}–{aiPrediction.forecast_1_day.max}</div>
              </div>
              <div style={{ background: '#0d1625', padding: '10px 14px', borderRadius: '10px', textAlign: 'center', border: '1px solid #f59e0b' }}>
                <div style={{ fontSize: '0.75rem', color: '#fbbf24' }}>In 3 Days</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fbbf24' }}>₹{aiPrediction.forecast_3_days.min}–{aiPrediction.forecast_3_days.max}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. My Registered Crops & Quick Select */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{t.farmer.myCropsTitle}</h3>
          <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
            Click crop to run real-time price & buyer analysis
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          {crops.map((c) => (
            <div 
              key={c.id} 
              className="glass-card" 
              onClick={() => {
                setSelectedCrop(c.name);
                setSelectedLotQuantity(c.quantity_kg);
              }}
              style={{ 
                padding: '18px', 
                cursor: 'pointer',
                borderColor: selectedCrop === c.name ? '#10b981' : 'rgba(255,255,255,0.08)',
                background: selectedCrop === c.name ? 'rgba(16, 185, 129, 0.08)' : '#152238'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>{c.name}</h4>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{c.variety}</span>
                </div>
                <span className="badge-green">{c.quality_grade} ({(c.quality_confidence * 100).toFixed(0)}%)</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.85rem', color: '#cbd5e1', marginTop: '12px', borderTop: '1px solid #1e293b', paddingTop: '10px' }}>
                <div><strong>Volume:</strong> {c.quantity_kg} KG</div>
                <div><strong>Target:</strong> ₹{c.expected_price_per_kg}/kg</div>
                <div><strong>Harvest:</strong> {c.harvest_date}</div>
                <div><strong>Status:</strong> <span style={{ color: '#34d399', fontWeight: 600 }}>{c.status}</span></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Mandi Price Discovery & Best Market Optimizer */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px' }}>
        
        {/* Mandi Price Comparison Table */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={18} color="#10b981" />
              <span>{t.farmer.mandiDiscoveryTitle} ({selectedCrop})</span>
            </h3>
            <span className="badge-blue">Live APMC Feeds</span>
          </div>

          <table className="custom-table">
            <thead>
              <tr>
                <th>Mandi / Market</th>
                <th>Min</th>
                <th>Max</th>
                <th>Modal</th>
                <th>Distance</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              {marketPrices.map((m, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 600, color: '#f8fafc' }}>{m.mandi_name}</td>
                  <td>₹{m.min_price}</td>
                  <td>₹{m.max_price}</td>
                  <td style={{ fontWeight: 700, color: '#34d399' }}>₹{m.modal_price}/kg</td>
                  <td style={{ color: '#94a3b8' }}>{m.distance_km} km</td>
                  <td>
                    <span className={m.price_trend === 'UP' ? 'badge-green' : (m.price_trend === 'DOWN' ? 'badge-amber' : 'badge-blue')}>
                      {m.price_trend === 'UP' ? '▲ Rising' : (m.price_trend === 'DOWN' ? '▼ Falling' : '■ Steady')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* AI Best Market & Net Profit Optimizer */}
        {bestMarket && (
          <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #10b981' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <DollarSign size={18} color="#10b981" />
                <span>{t.farmer.bestMarketTitle}</span>
              </h3>
              <span className="badge-green">AI Profit Optimizer</span>
            </div>

            <div style={{ background: '#0d1625', padding: '14px', borderRadius: '12px', marginBottom: '16px', border: '1px solid #10b981' }}>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>🏆 Recommended Destination for {selectedLotQuantity} KG {selectedCrop}:</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#34d399', margin: '4px 0' }}>
                {bestMarket.best_market_name}
              </div>
              <div style={{ fontSize: '0.88rem', color: '#cbd5e1' }}>
                Expected Net Income: <strong>₹{bestMarket.best_net_income.toLocaleString()}</strong> (Extra <strong>+₹{bestMarket.extra_profit}</strong> profit over local market)
              </div>
            </div>

            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: '8px', fontWeight: 600 }}>
              📊 Net Income Formula: (Mandi Rate × Quantity) – Transport Freight Cost
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {bestMarket.comparison_table.map((row, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: row.is_best ? 'rgba(16, 185, 129, 0.12)' : '#152238', borderRadius: '8px', border: row.is_best ? '1px solid #10b981' : '1px solid #1e3150' }}>
                  <div>
                    <div style={{ fontWeight: 600, color: '#f8fafc', fontSize: '0.9rem' }}>{row.mandi_name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Gross ₹{row.gross_revenue} - Transport ₹{row.transport_cost}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, color: row.is_best ? '#34d399' : '#f8fafc', fontSize: '0.95rem' }}>
                      Net: ₹{row.net_income.toLocaleString()}
                    </div>
                    {row.is_best && <span style={{ fontSize: '0.7rem', color: '#34d399', fontWeight: 700 }}>HIGHEST PROFIT</span>}
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

      </div>

      {/* 5. AI Buyer Matches & Offers / Negotiations */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px' }}>
        
        {/* AI Matched Buyers */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>
            🤝 {t.farmer.matchedBuyersTitle}
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {matchedBuyers.map((b) => (
              <div key={b.requirement_id} className="glass-card" style={{ padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{b.buyer_name}</span>
                    <ShieldCheck size={14} color="#34d399" />
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '2px' }}>
                    Needs {b.quantity_needed_kg} KG {b.crop_name} • Max ₹{b.max_offered_price}/kg
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {b.buyer_location}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#34d399' }}>
                    {b.match_score}%
                  </div>
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>AI Match</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Incoming Offers & Negotiation */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>
            📬 Buyer Offers & Counter-Negotiations
          </h3>

          {offers.length === 0 ? (
            <div style={{ color: '#94a3b8', fontSize: '0.9rem', textAlign: 'center', padding: '30px 0' }}>
              No pending buyer offers right now.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {offers.map((off) => (
                <div key={off.id} className="glass-card" style={{ padding: '16px', borderLeft: '4px solid #f59e0b' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1rem' }}>{off.buyer_name}</div>
                      <div style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '2px' }}>
                        Offered: <strong>₹{off.proposed_price_per_kg}/KG</strong> for {off.quantity_kg} KG {off.crop_name}
                      </div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>
                        Total Payout: ₹{off.total_amount.toLocaleString()}
                      </div>
                    </div>
                    <span className={off.status === 'ACCEPTED' ? 'badge-green' : 'badge-amber'}>
                      {off.status}
                    </span>
                  </div>

                  {off.status !== 'ACCEPTED' && (
                    <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
                      <button 
                        className="btn-primary" 
                        style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                        onClick={() => handleAcceptOffer(off.id)}
                      >
                        <CheckCircle size={14} /> {t.farmer.acceptOffer}
                      </button>
                      <button 
                        className="btn-secondary" 
                        style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                        onClick={() => {
                          setActiveNegotiateOffer(off);
                          setCounterPrice(off.proposed_price_per_kg + 1);
                        }}
                      >
                        <MessageSquare size={14} /> {t.farmer.negotiate}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* 6. Active Orders & Escrow Tracking */}
      {activeOrder && (
        <div className="glass-panel" style={{ padding: '22px', borderLeft: '4px solid #3b82f6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>
                📦 Order #{activeOrder.id}: {activeOrder.quantity_kg} KG {activeOrder.crop_name}
              </h3>
              <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '2px' }}>
                Buyer: <strong>{activeOrder.buyer_name}</strong> • Transporter: <strong>{activeOrder.transporter_name}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span className="badge-green">
                <ShieldCheck size={14} /> Escrow: ₹{activeOrder.total_order_amount.toLocaleString()} ({activeOrder.escrow_status})
              </span>
              <span className="badge-blue">
                Delivery OTP: {activeOrder.delivery_otp}
              </span>
            </div>
          </div>

          {/* Stepper Status Progression */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px', marginTop: '16px' }}>
            {[
              { step: 'CREATED', label: '1. Deal Locked' },
              { step: 'TRANSPORT_ASSIGNED', label: '2. Transport Assigned' },
              { step: 'IN_TRANSIT', label: '3. In Transit' },
              { step: 'DELIVERED', label: '4. Delivered' },
              { step: 'COMPLETED', label: '5. Payment Released' }
            ].map((st, idx) => {
              const isDone = ['IN_TRANSIT', 'DELIVERED', 'COMPLETED'].includes(activeOrder.order_status) && idx <= 2;
              return (
                <div key={st.step} style={{ background: isDone ? 'rgba(16, 185, 129, 0.15)' : '#152238', border: isDone ? '1px solid #10b981' : '1px solid #1e3150', padding: '10px', borderRadius: '10px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: isDone ? '#34d399' : '#94a3b8', fontWeight: 700 }}>
                    {st.label}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: isDone ? '#34d399' : '#64748b', marginTop: '4px' }}>
                    {isDone ? '✓ Completed' : 'Pending'}
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* MODAL 1: Register Crop with AI Quality Scan */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '16px' }}>
              🌾 {t.farmer.addCropBtn}
            </h3>

            <form onSubmit={handleAddCropSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px', display: 'block' }}>Crop Name</label>
                <select 
                  className="form-input"
                  value={newCropName}
                  onChange={(e) => setNewCropName(e.target.value)}
                >
                  <option value="Tomato">Tomato (टमाटर / टोमॅटो)</option>
                  <option value="Onion">Onion (प्याज / कांदा)</option>
                  <option value="Potato">Potato (आलू / बटाटा)</option>
                  <option value="Wheat">Wheat (गेहूं / गहू)</option>
                  <option value="Soybean">Soybean (सोयाबीन)</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px', display: 'block' }}>Total Quantity (KG)</label>
                  <input 
                    type="number" 
                    className="form-input"
                    value={newCropQty}
                    onChange={(e) => setNewCropQty(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px', display: 'block' }}>Expected Price (₹/KG)</label>
                  <input 
                    type="number" 
                    className="form-input"
                    value={newCropPrice}
                    onChange={(e) => setNewCropPrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px', display: 'block' }}>Variety / Type</label>
                <input 
                  type="text" 
                  className="form-input"
                  value={newCropVariety}
                  onChange={(e) => setNewCropVariety(e.target.value)}
                />
              </div>

              {/* AI Quality Scan Section */}
              <div style={{ background: '#0d1625', border: '1px solid #1e3150', borderRadius: '12px', padding: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#34d399', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Camera size={16} /> AI Crop Quality Estimator
                  </div>
                  <button 
                    type="button" 
                    className="btn-accent" 
                    style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                    onClick={handleAiScan}
                    disabled={aiQualityScanning}
                  >
                    {aiQualityScanning ? "Scanning..." : t.farmer.aiScanBtn}
                  </button>
                </div>

                {aiQualityResult && (
                  <div className="animate-fade-in" style={{ fontSize: '0.82rem', color: '#cbd5e1', borderTop: '1px solid #1e293b', paddingTop: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span><strong>Estimated Grade:</strong> {aiQualityResult.estimated_grade}</span>
                      <span className="badge-green">Confidence: {aiQualityResult.confidence_pct}%</span>
                    </div>
                    <div>• Color Uniformity: {aiQualityResult.attributes.color_uniformity}</div>
                    <div>• Surface Defects: {aiQualityResult.attributes.surface_defects}</div>
                    <div>• Firmness Index: {aiQualityResult.attributes.firmness}</div>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  List Crop on Marketplace
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Counter Negotiation Modal */}
      {activeNegotiateOffer && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '12px' }}>
              💬 Counter-Offer for {activeNegotiateOffer.buyer_name}
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8' }}>
              Buyer offered: <strong>₹{activeNegotiateOffer.proposed_price_per_kg}/kg</strong> for {activeNegotiateOffer.quantity_kg} KG {activeNegotiateOffer.crop_name}.
            </p>

            <form onSubmit={handleSendCounter} style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' }}>
              <div>
                <label style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px', display: 'block' }}>Your Proposed Counter Price (₹/KG)</label>
                <input 
                  type="number"
                  className="form-input"
                  value={counterPrice}
                  onChange={(e) => setCounterPrice(e.target.value)}
                  placeholder="e.g. 31"
                  required
                />
              </div>

              <div style={{ background: '#0d1625', padding: '12px', borderRadius: '10px', fontSize: '0.85rem', color: '#cbd5e1' }}>
                Revised Payout: <strong>₹{(Number(counterPrice) * activeNegotiateOffer.quantity_kg || 0).toLocaleString()}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" className="btn-secondary" onClick={() => setActiveNegotiateOffer(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Send Counter Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
