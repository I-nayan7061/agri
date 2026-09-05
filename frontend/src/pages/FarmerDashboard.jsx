import React, { useState, useEffect } from 'react';
import { 
  CloudSun, TrendingUp, Sparkles, Plus, CheckCircle, ShieldCheck, 
  Truck, ArrowRight, Camera, DollarSign, MapPin, MessageSquare, 
  Layers, Package, ChevronRight, Phone
} from 'lucide-react';
import { api } from '../services/api';

export default function FarmerDashboard({ user, language = 'en', t }) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'crops', 'prices', 'buyers', 'orders'
  const [crops, setCrops] = useState([]);
  const [marketPrices, setMarketPrices] = useState([]);
  const [aiPrediction, setAiPrediction] = useState(null);
  const [bestMarket, setBestMarket] = useState(null);
  const [matchedBuyers, setMatchedBuyers] = useState([]);
  const [offers, setOffers] = useState([]);
  const [orders, setOrders] = useState([]);

  // Selected crop for discovery
  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [selectedLotQuantity, setSelectedLotQuantity] = useState(500);

  // Modals & form state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCropName, setNewCropName] = useState('Tomato');
  const [newCropQty, setNewCropQty] = useState(500);
  const [newCropPrice, setNewCropPrice] = useState(30);
  const [newCropVariety, setNewCropVariety] = useState('Vaibhav Red');
  const [aiQualityScanning, setAiQualityScanning] = useState(false);
  const [aiQualityResult, setAiQualityResult] = useState(null);

  // Negotiation Modal
  const [activeNegotiateOffer, setActiveNegotiateOffer] = useState(null);
  const [counterPrice, setCounterPrice] = useState('');

  useEffect(() => {
    loadData();
  }, [selectedCrop, selectedLotQuantity]);

  const loadData = async () => {
    const cropsData = await api.getCrops(user?.id || 1);
    setCrops(cropsData);

    const pricesData = await api.getMarketPrices(selectedCrop);
    setMarketPrices(pricesData);

    const predictionData = await api.getAiPrediction(selectedCrop, 'Pune');
    setAiPrediction(predictionData);

    const bestMktData = await api.getBestMarket(selectedCrop, selectedLotQuantity, 'Pune');
    setBestMarket(bestMktData);

    const buyersData = await api.getMatchedBuyers(1);
    setMatchedBuyers(buyersData);

    const offersData = await api.getFarmerOffers(user?.id || 1);
    setOffers(offersData);

    const ordersData = await api.getOrders(user?.id || 1, 'farmer');
    setOrders(ordersData);
  };

  const getMilestoneIndex = (status, escrowStatus) => {
    if (status === 'COMPLETED' || escrowStatus === 'RELEASED') return 4;
    if (status === 'DELIVERED') return 3;
    if (status === 'IN_TRANSIT' || status === 'PICKED_UP' || status === 'ARRIVED') return 2;
    if (status === 'TRANSPORT_ASSIGNED') return 1;
    return 0; // 'CREATED'
  };

  const handleAiScan = async (fileInput = null) => {
    setAiQualityScanning(true);
    try {
      let fileToUpload = fileInput;
      if (!fileToUpload) {
        // Create an in-memory test image blob for instant camera simulation
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = newCropName === 'Tomato' ? '#dc2626' : (newCropName === 'Onion' ? '#d97706' : '#65a30d');
        ctx.fillRect(0, 0, 256, 256);
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(110, 10, 36, 40); // stem
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg'));
        fileToUpload = new File([blob], `${newCropName.toLowerCase()}_scan.jpg`, { type: 'image/jpeg' });
      }

      const res = await api.analyzeCropQuality(fileToUpload, newCropName);
      setAiQualityResult(res);
    } catch (err) {
      console.error("AI Scan failed:", err);
    } finally {
      setAiQualityScanning(false);
    }
  };

  const handleAddCropSubmit = async (e) => {
    e.preventDefault();
    await api.addCrop({
      farmer_id: user?.id || 1,
      name: newCropName,
      variety: newCropVariety,
      quantity_kg: Number(newCropQty),
      expected_price_per_kg: Number(newCropPrice),
      location: user?.village_or_city || 'Baramati, Pune'
    });
    setShowAddModal(false);
    setAiQualityResult(null);
    loadData();
  };

  const handleAcceptOffer = async (offerId) => {
    await api.acceptOffer(offerId);
    alert(t?.farmer?.offerAcceptedAlert || "Deal confirmed! Order created and Buyer has locked funds in Escrow.");
    loadData();
  };

  const handleSendCounter = async (e) => {
    e.preventDefault();
    if (!counterPrice || !activeNegotiateOffer) return;
    await api.counterOffer(activeNegotiateOffer.id, user?.id || 1, Number(counterPrice));
    setActiveNegotiateOffer(null);
    setCounterPrice('');
    alert(t?.farmer?.counterSentAlert || `Counter offer of ₹${counterPrice}/kg sent to buyer!`);
    loadData();
  };

  return (
    <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* 1. Farmer Header & Village Banner */}
      <div className="card" style={{ padding: '20px 24px', background: '#ffffff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>
              {t?.farmer?.greeting || "Namaste"}, {user?.name || 'Ramesh Patil'}!
            </h1>
            <span className="badge badge-green"><ShieldCheck size={13} /> {t?.farmer?.verifiedFarmer || "KYC Verified Farmer"}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b', fontSize: '0.85rem', marginTop: '4px' }}>
            <MapPin size={15} color="#16a34a" />
            <span>{user?.village_or_city || 'Baramati, Pune'} (GPS: 18.15°N, 74.57°E)</span>
          </div>
        </div>

        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={18} />
          <span>{t?.farmer?.addCropBtn || "+ Register New Crop (with AI Scan)"}</span>
        </button>
      </div>

      {/* 2. Mobile-Friendly Navigation Tabs */}
      <div style={{ display: 'flex', background: '#ffffff', padding: '6px', borderRadius: '12px', border: '1px solid #e2e8f0', gap: '6px', overflowX: 'auto' }}>
        {[
          { key: 'overview', label: t?.farmer?.tabs?.overview || '📊 Farm Overview' },
          { key: 'crops', label: `${t?.farmer?.tabs?.crops || '🌾 My Crops'} (${crops.length})` },
          { key: 'prices', label: t?.farmer?.tabs?.prices || '📈 Mandi Prices & Profit Optimizer' },
          { key: 'buyers', label: `${t?.farmer?.tabs?.buyers || '🤝 Buyers & Offers'} (${offers.length})` },
          { key: 'orders', label: `${t?.farmer?.tabs?.orders || '📦 Orders & Escrow'} (${orders.length})` }
        ].map((tabItem) => (
          <button
            key={tabItem.key}
            onClick={() => setActiveTab(tabItem.key)}
            style={{
              background: activeTab === tabItem.key ? '#16a34a' : 'transparent',
              color: activeTab === tabItem.key ? '#ffffff' : '#64748b',
              border: 'none',
              padding: '10px 16px',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: activeTab === tabItem.key ? 700 : 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s'
            }}
          >
            {tabItem.label}
          </button>
        ))}
      </div>

      {/* 3. TAB: Overview & AI Insights */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Weather & AI Banner Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            
            {/* AI Price Recommendation Banner */}
            {aiPrediction && (
              <div className="card" style={{ padding: '22px', borderLeft: '4px solid #16a34a', background: '#f0fdf4' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Sparkles size={18} color="#ffffff" />
                  </div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#15803d', margin: 0 }}>
                    {t?.farmer?.aiAlertTitle || "AI Recommendation: WAIT 2-3 DAYS"}
                  </h3>
                </div>
                <p style={{ color: '#166534', fontSize: '0.9rem', lineHeight: 1.5, margin: '8px 0 16px' }}>
                  {t?.farmer?.aiAlertDesc || aiPrediction.recommendation_reason}
                </p>

                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ background: '#ffffff', padding: '8px 14px', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                    <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                      {language === 'mr' ? 'पुणे सध्याचा भाव' : (language === 'hi' ? 'पुणे वर्तमान भाव' : 'Current Pune Modal')}
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>₹{aiPrediction.current_modal_price}/kg</div>
                  </div>
                  <div style={{ background: '#ffffff', padding: '8px 14px', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                    <div style={{ fontSize: '0.72rem', color: '#15803d' }}>
                      {language === 'mr' ? 'उद्याचा अपेक्षित दर' : (language === 'hi' ? 'कल का संभावित दर' : 'Tomorrow Expected')}
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 800, color: '#15803d' }}>₹{aiPrediction.forecast_1_day.min}–₹{aiPrediction.forecast_1_day.max}</div>
                  </div>
                  <div style={{ background: '#ffffff', padding: '8px 14px', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                    <div style={{ fontSize: '0.72rem', color: '#b45309' }}>
                      {language === 'mr' ? '३ दिवसांत अंदाज' : (language === 'hi' ? '3 दिनों में अनुमान' : 'In 3 Days')}
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 800, color: '#b45309' }}>₹{aiPrediction.forecast_3_days.min}–₹{aiPrediction.forecast_3_days.max}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Weather Advisory Card */}
            <div className="card" style={{ padding: '22px', borderLeft: '4px solid #d97706', background: '#fefce8' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <CloudSun size={24} color="#d97706" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#b45309', margin: 0 }}>
                  {t?.farmer?.weatherTitle || "Baramati Weather Advisory"}
                </h3>
              </div>
              <p style={{ color: '#854d0e', fontSize: '0.9rem', lineHeight: 1.5, margin: '8px 0 16px' }}>
                {t?.farmer?.weatherDesc || "28°C • 70% Rain forecast tomorrow evening. Plan harvesting and covered logistics to prevent moisture damage."}
              </p>
              <span className="badge badge-amber">
                {language === 'mr' ? 'काढणी सल्ला' : (language === 'hi' ? 'कटाई परामर्श' : 'Harvest Alert')}
              </span>
            </div>

          </div>

          {/* Quick Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            <div className="card" style={{ padding: '20px' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                {language === 'mr' ? 'नोंदणीकृत पिके' : (language === 'hi' ? 'पंजीकृत फसलें' : 'Active Crops Registered')}
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>{crops.length} {t?.common?.filterAll === 'सर्व' ? 'पिके' : 'Lots'}</div>
              <div style={{ fontSize: '0.78rem', color: '#16a34a', marginTop: '4px' }}>1,700 {t?.common?.kg || 'KG'} {t?.common?.total || 'Total'}</div>
            </div>
            <div className="card" style={{ padding: '20px' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                {language === 'mr' ? 'खरेदीदारांकडून ऑफर्स' : (language === 'hi' ? 'खरीदारों से प्राप्त ऑफर' : 'Pending Buyer Offers')}
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#d97706', marginTop: '4px' }}>{offers.length} {t?.common?.filterAll === 'सर्व' ? 'ऑफर्स' : 'Offers'}</div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>ABC Foods: ₹30/{t?.common?.kg || 'KG'}</div>
            </div>
            <div className="card" style={{ padding: '20px' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                {language === 'mr' ? 'सक्रिय ऑर्डर्स / वाहतूक' : (language === 'hi' ? 'सक्रिय ऑर्डर व ढुलाई' : 'Active Orders in Transit')}
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#2563eb', marginTop: '4px' }}>{orders.length} {t?.common?.filterAll === 'सर्व' ? 'खेपा' : 'Shipments'}</div>
              <div style={{ fontSize: '0.78rem', color: '#16a34a', marginTop: '4px' }}>₹16,200 {t?.farmer?.escrowLockedBadge || 'Escrow Locked'}</div>
            </div>
          </div>

        </div>
      )}

      {/* 4. TAB: My Registered Crops */}
      {activeTab === 'crops' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{t?.farmer?.myCropsTitle || "My Crops"} ({crops.length})</h2>
            <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
              <Plus size={16} /> {t?.farmer?.addCropBtn || "Add Crop"}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            {crops.map((c) => (
              <div key={c.id} className="card card-hoverable" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>{c.name}</h3>
                    <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>{c.variety}</div>
                  </div>
                  <span className="badge badge-green">{c.quality_grade} ({(c.quality_confidence * 100).toFixed(0)}%)</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '16px', borderTop: '1px solid #f1f5f9', paddingTop: '14px', fontSize: '0.88rem' }}>
                  <div><strong>{t?.farmer?.quantity || "Quantity"}:</strong> {c.quantity_kg} {t?.common?.kg || 'KG'}</div>
                  <div><strong>{t?.farmer?.expectedPrice || "Target Price"}:</strong> ₹{c.expected_price_per_kg}/{t?.common?.kg || 'KG'}</div>
                  <div><strong>{t?.farmer?.harvestDate || "Harvest"}:</strong> {c.harvest_date}</div>
                  <div><strong>{t?.common?.status || "Status"}:</strong> <span style={{ color: '#16a34a', fontWeight: 700 }}>{c.status}</span></div>
                </div>

                <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
                  <button 
                    onClick={() => {
                      setSelectedCrop(c.name);
                      setSelectedLotQuantity(c.quantity_kg);
                      setActiveTab('prices');
                    }}
                    className="btn btn-secondary" 
                    style={{ width: '100%', fontSize: '0.82rem', padding: '8px' }}
                  >
                    {t?.farmer?.bestMarketTitle || "View Best Markets"}
                  </button>
                  <button 
                    onClick={() => setActiveTab('buyers')}
                    className="btn btn-primary" 
                    style={{ width: '100%', fontSize: '0.82rem', padding: '8px' }}
                  >
                    {language === 'mr' ? 'खरेदीदार शोधा' : (language === 'hi' ? 'खरीदार खोजें' : 'Find Buyers')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. TAB: Mandi Price Discovery & Profit Optimizer */}
      {activeTab === 'prices' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px' }}>
          
          {/* Mandi Rate Comparison Table */}
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                  {t?.farmer?.mandiDiscoveryTitle || "Mandi Price Discovery & Comparison"} ({selectedCrop})
                </h3>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  {language === 'mr' ? '२५० किमी परिसरातील थेट एपीएमसी बाजार भाव' : (language === 'hi' ? '250 किमी दायरे में एपीएमसी मंडी भाव' : 'Live APMC rates within 250km radius')}
                </div>
              </div>
              
              <select 
                value={selectedCrop} 
                onChange={(e) => setSelectedCrop(e.target.value)}
                style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', fontSize: '0.85rem', fontWeight: 700 }}
              >
                <option value="Tomato">Tomato (टोमॅटो / टमाटर)</option>
                <option value="Onion">Onion (कांदा / प्याज)</option>
                <option value="Potato">Potato (बटाटा / आलू)</option>
                <option value="Wheat">Wheat (गहू / गेहूं)</option>
                <option value="Soybean">Soybean (सोयाबीन)</option>
              </select>
            </div>

            <div className="table-container">
              <table className="clean-table">
                <thead>
                  <tr>
                    <th>{t?.farmer?.mandiName || "Mandi Name"}</th>
                    <th>Min</th>
                    <th>Max</th>
                    <th>{t?.farmer?.grossPrice || "Modal Rate"}</th>
                    <th>{t?.common?.distance || "Distance"}</th>
                    <th>{t?.common?.status || "Trend"}</th>
                  </tr>
                </thead>
                <tbody>
                  {marketPrices.map((m, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 700, color: '#0f172a' }}>{m.mandi_name}</td>
                      <td>₹{m.min_price}</td>
                      <td>₹{m.max_price}</td>
                      <td style={{ fontWeight: 800, color: '#16a34a' }}>₹{m.modal_price}/{t?.common?.kg || 'kg'}</td>
                      <td style={{ color: '#64748b' }}>{m.distance_km} km</td>
                      <td>
                        <span className={m.price_trend === 'UP' ? 'badge badge-green' : 'badge badge-amber'}>
                          {m.price_trend === 'UP' ? (language === 'mr' ? '▲ तेजी' : '▲ Rising') : (language === 'mr' ? '■ स्थिर' : '■ Steady')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Best Market Net Profit Optimizer */}
          {bestMarket && (
            <div className="card" style={{ padding: '24px', borderLeft: '4px solid #16a34a' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <DollarSign size={20} color="#16a34a" />
                  <span>{t?.farmer?.bestMarketTitle || "AI Best Market & Net Profit Optimizer"}</span>
                </h3>
                <span className="badge badge-green">
                  {language === 'mr' ? 'वाहतूक खर्च वजावट' : (language === 'hi' ? 'परिवहन कटौती सहित' : 'Smart Freight Deduction')}
                </span>
              </div>

              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '16px', borderRadius: '12px', marginBottom: '16px' }}>
                <div style={{ fontSize: '0.8rem', color: '#166534', fontWeight: 700 }}>
                  🏆 {t?.farmer?.aiBestPick || "AI Best Market Choice"} ({selectedLotQuantity} {t?.common?.kg || 'KG'} {selectedCrop}):
                </div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#15803d', margin: '4px 0' }}>
                  {bestMarket.best_market_name}
                </div>
                <div style={{ fontSize: '0.88rem', color: '#166534' }}>
                  {t?.farmer?.netPayout || "Estimated Net Income"}: <strong>₹{bestMarket.best_net_income.toLocaleString()}</strong> (<strong>+₹{bestMarket.extra_profit}</strong> {t?.farmer?.extraIncome || "extra net profit vs nearest local mandi"})
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {bestMarket.comparison_table.map((row, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: row.is_best ? '#f0fdf4' : '#f8fafc', borderRadius: '8px', border: row.is_best ? '1px solid #86efac' : '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem' }}>{row.mandi_name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {t?.farmer?.grossPrice || "Gross"} ₹{row.gross_revenue} – {t?.farmer?.transportDeduction || "Transport"} ₹{row.transport_cost}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 800, color: row.is_best ? '#15803d' : '#0f172a', fontSize: '0.95rem' }}>
                        {t?.farmer?.netPayout || "Net"}: ₹{row.net_income.toLocaleString()}
                      </div>
                      {row.is_best && <span style={{ fontSize: '0.7rem', color: '#15803d', fontWeight: 700 }}>RECOMMENDED</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* 6. TAB: Matched Buyers & Offers */}
      {activeTab === 'buyers' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px' }}>
          
          {/* AI Matched Buyers */}
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px' }}>
              🤝 {t?.farmer?.matchedBuyersTitle || "AI-Matched Verified Buyers"}
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {matchedBuyers.map((b) => (
                <div key={b.requirement_id} className="card" style={{ padding: '16px', background: '#f8fafc' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontWeight: 800, fontSize: '0.98rem' }}>{b.buyer_name}</span>
                        <ShieldCheck size={15} color="#16a34a" />
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
                        {b.quantity_needed_kg} {t?.common?.kg || 'KG'} {b.crop_name} • Max: ₹{b.max_offered_price}/{t?.common?.kg || 'kg'}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px' }}>
                        {b.buyer_location}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#16a34a' }}>
                        {b.match_score}%
                      </div>
                      <span style={{ fontSize: '0.7rem', color: '#64748b' }}>AI Match</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Incoming Buyer Offers */}
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px' }}>
              📬 {language === 'mr' ? 'प्राप्त खरेदीदार ऑफर्स आणि घासाघीस' : (language === 'hi' ? 'प्राप्त खरीद प्रस्ताव एवं मोलभाव' : 'Received Direct Offers & Negotiations')}
            </h3>

            {offers.length === 0 ? (
              <div style={{ color: '#64748b', textAlign: 'center', padding: '30px' }}>
                {t?.common?.noData || "No pending buyer offers at this time."}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {offers.map((off) => (
                  <div key={off.id} className="card" style={{ padding: '18px', borderLeft: '4px solid #d97706', background: '#ffffff' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>{off.buyer_name}</div>
                        <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '4px' }}>
                          {t?.farmer?.expectedPrice || "Offered"}: <strong>₹{off.proposed_price_per_kg}/{t?.common?.kg || 'KG'}</strong> for {off.quantity_kg} {t?.common?.kg || 'KG'} {off.crop_name}
                        </div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#16a34a', marginTop: '4px' }}>
                          {t?.common?.total || "Total Payout"}: ₹{off.total_amount.toLocaleString()}
                        </div>
                      </div>
                      <span className={off.status === 'ACCEPTED' ? 'badge badge-green' : 'badge badge-amber'}>
                        {off.status}
                      </span>
                    </div>

                    {off.status !== 'ACCEPTED' && (
                      <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
                        <button 
                          className="btn btn-primary" 
                          style={{ padding: '8px 16px', fontSize: '0.82rem' }}
                          onClick={() => handleAcceptOffer(off.id)}
                        >
                          <CheckCircle size={14} /> {t?.farmer?.acceptOffer || "Accept Offer"}
                        </button>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '8px 16px', fontSize: '0.82rem' }}
                          onClick={() => {
                            setActiveNegotiateOffer(off);
                            setCounterPrice(off.proposed_price_per_kg + 1);
                          }}
                        >
                          <MessageSquare size={14} /> {t?.farmer?.negotiate || "Counter Offer"}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* 7. TAB: Active Orders & Escrow */}
      {activeTab === 'orders' && (
        <div className="card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '16px' }}>
            📦 {t?.farmer?.ordersTitle || "Active Orders & Escrow Tracking"}
          </h2>

          {orders.length === 0 ? (
            <div style={{ color: '#64748b', textAlign: 'center', padding: '30px' }}>
              {t?.common?.noData || "No active shipments. Confirmed buyer offers will appear here automatically."}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {orders.map((ord) => (
                <div key={ord.id} className="card" style={{ padding: '20px', borderLeft: '4px solid #16a34a', background: '#f8fafc' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                        Order #{ord.id}: {ord.quantity_kg} {t?.common?.kg || 'KG'} {ord.crop_name}
                      </h3>
                      <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>
                        Buyer: <strong>{ord.buyer_name}</strong> • Transporter: <strong>{ord.transporter_name}</strong>
                      </div>
                      <div style={{ fontSize: '0.9rem', color: '#15803d', fontWeight: 700, marginTop: '4px' }}>
                        Crop Value: ₹{ord.crop_total_amount.toLocaleString()} • Freight: ₹{ord.transport_fee}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <span className="badge badge-green">
                        <ShieldCheck size={13} /> Escrow: ₹{ord.total_order_amount.toLocaleString()} ({ord.escrow_status})
                      </span>
                      <span className="badge badge-blue">
                        Delivery OTP: {ord.delivery_otp}
                      </span>
                    </div>
                  </div>

                  {/* Step-by-step Progression */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px', marginTop: '16px' }}>
                    {[
                      { step: 'CREATED', label: t?.farmer?.stepBooked || '1. Deal Locked' },
                      { step: 'TRANSPORT_ASSIGNED', label: t?.farmer?.stepTransporter || '2. Transport Assigned' },
                      { step: 'IN_TRANSIT', label: t?.farmer?.stepInTransit || '3. In Transit' },
                      { step: 'DELIVERED', label: t?.farmer?.stepDelivered || '4. Delivered' },
                      { step: 'COMPLETED', label: t?.farmer?.escrowReleasedBadge || '5. Payment Released' }
                    ].map((st, idx) => {
                      const isDone = idx <= getMilestoneIndex(ord.order_status, ord.escrow_status);
                      return (
                        <div key={st.step} style={{ background: isDone ? '#dcfce7' : '#ffffff', border: isDone ? '1px solid #86efac' : '1px solid #e2e8f0', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: isDone ? '#15803d' : '#64748b' }}>
                            {st.label}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: isDone ? '#15803d' : '#94a3b8', marginTop: '2px' }}>
                            {isDone ? (t?.common?.completed || '✓ Completed') : (t?.common?.pending || 'Pending')}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: Register Crop with AI Quality Scan */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '16px', color: '#0f172a' }}>
              🌾 {t?.farmer?.addCropBtn || "Register Crop for Sale"}
            </h3>

            <form onSubmit={handleAddCropSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label className="form-label">{t?.common?.selectCrop || "Crop Name"}</label>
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
                  <label className="form-label">{t?.farmer?.quantity || "Quantity"} (KG)</label>
                  <input 
                    type="number" 
                    className="form-input"
                    value={newCropQty}
                    onChange={(e) => setNewCropQty(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="form-label">{t?.farmer?.expectedPrice || "Target Price"} (₹/KG)</label>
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
                <label className="form-label">{language === 'mr' ? 'पिकाचा प्रकार / वाण' : (language === 'hi' ? 'फसल किस्म / वैरायटी' : 'Crop Variety / Strain')}</label>
                <input 
                  type="text" 
                  className="form-input"
                  value={newCropVariety}
                  onChange={(e) => setNewCropVariety(e.target.value)}
                />
              </div>

              {/* AI Quality Optical Scan Section */}
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '14px' }}>
                <input 
                  type="file" 
                  id="farmerCropPhotoInput" 
                  accept="image/*" 
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleAiScan(e.target.files[0]);
                    }
                  }} 
                  style={{ display: 'none' }} 
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#15803d', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Camera size={16} /> {t?.farmer?.aiScanModalTitle || "AI Optical Crop Quality Analysis"}
                  </div>
                  
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button 
                      type="button" 
                      className="btn btn-secondary" 
                      style={{ padding: '6px 10px', fontSize: '0.78rem', background: '#ffffff' }}
                      onClick={() => document.getElementById('farmerCropPhotoInput').click()}
                      disabled={aiQualityScanning}
                    >
                      📁 Upload Photo
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-primary" 
                      style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                      onClick={() => handleAiScan(null)}
                      disabled={aiQualityScanning}
                    >
                      {aiQualityScanning ? (t?.farmer?.scanning || "Analyzing Pixels...") : (t?.farmer?.aiScanBtn || "📸 Instant Scan")}
                    </button>
                  </div>
                </div>

                {aiQualityResult && (
                  <div style={{ fontSize: '0.82rem', color: '#334155', borderTop: '1px solid #e2e8f0', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span><strong>{t?.farmer?.aiGrade || "Estimated Grade"}:</strong> <span style={{ color: '#16a34a', fontWeight: 800 }}>{aiQualityResult.estimated_grade}</span></span>
                      <span className="badge badge-green">{t?.farmer?.confidence || "Confidence"}: {aiQualityResult.confidence_pct}%</span>
                    </div>
                    <div>• <strong>{t?.farmer?.colorUniformity || "Color Uniformity"}:</strong> {aiQualityResult.attributes?.color_uniformity}</div>
                    <div>• <strong>{t?.farmer?.surfaceDefects || "Surface Defects"}:</strong> {aiQualityResult.attributes?.surface_defects}</div>
                    <div>• <strong>{t?.farmer?.firmness || "Firmness"}:</strong> {aiQualityResult.attributes?.firmness}</div>
                    {aiQualityResult.pixel_telemetry && (
                      <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '4px', background: '#f1f5f9', padding: '4px 8px', borderRadius: '4px' }}>
                        CV Telemetry: {aiQualityResult.pixel_telemetry.resolution} • R:{aiQualityResult.pixel_telemetry.r_mean} G:{aiQualityResult.pixel_telemetry.g_mean} B:{aiQualityResult.pixel_telemetry.b_mean}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  {t?.common?.cancel || "Cancel"}
                </button>
                <button type="submit" className="btn btn-primary">
                  {t?.farmer?.addCropBtn || "List Crop"}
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
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '12px', color: '#0f172a' }}>
              💬 {t?.farmer?.counterModalTitle || "Counter-Offer"} ({activeNegotiateOffer.buyer_name})
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
              {t?.farmer?.currentBuyerOffer || "Buyer offered"}: <strong>₹{activeNegotiateOffer.proposed_price_per_kg}/{t?.common?.kg || 'kg'}</strong> for {activeNegotiateOffer.quantity_kg} {t?.common?.kg || 'KG'} {activeNegotiateOffer.crop_name}.
            </p>

            <form onSubmit={handleSendCounter} style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' }}>
              <div>
                <label className="form-label">{t?.farmer?.enterCounterPrice || "Your Proposed Counter Price (₹/KG)"}</label>
                <input 
                  type="number"
                  className="form-input"
                  value={counterPrice}
                  onChange={(e) => setCounterPrice(e.target.value)}
                  placeholder="e.g. 31"
                  required
                />
              </div>

              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', fontSize: '0.85rem', color: '#334155' }}>
                {t?.farmer?.netPayout || "Revised Payout"}: <strong>₹{(Number(counterPrice) * activeNegotiateOffer.quantity_kg || 0).toLocaleString()}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setActiveNegotiateOffer(null)}>
                  {t?.common?.cancel || "Cancel"}
                </button>
                <button type="submit" className="btn btn-primary">
                  {t?.farmer?.sendCounterBtn || "Send Counter Offer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
