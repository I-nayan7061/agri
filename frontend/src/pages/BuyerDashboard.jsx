import React, { useState, useEffect } from 'react';
import { 
  Building2, Plus, ShieldCheck, Send, CheckCircle, 
  MapPin, Scale, DollarSign, Truck, AlertCircle, FileText,
  MessageSquare, Clock, History, Search, Store, Calendar, 
  Layers, ChevronRight, Warehouse as WarehouseIcon
} from 'lucide-react';
import { api } from '../services/api';
import { translations } from '../translations';
import MarketDirectory from './MarketDirectory';

export default function BuyerDashboard({ user, onRequireAuth = null, language = 'en', t: propT }) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'requirements' | 'markets' | 'farmers' | 'offers' | 'orders' | 'storage'
  const [requirements, setRequirements] = useState([]);
  const [matchedFarmers, setMatchedFarmers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [offers, setOffers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [availableMarketplaceCrops, setAvailableMarketplaceCrops] = useState([]);
  const [marketplaceCropFilter, setMarketplaceCropFilter] = useState('All');
  const [marketplaceGradeFilter, setMarketplaceGradeFilter] = useState('All');
  const [marketplaceLoading, setMarketplaceLoading] = useState(false);

  const t = propT || translations[language] || translations.en;

  // Modals & Form states for Purchase Requirement (Section 12)
  const [showPostModal, setShowPostModal] = useState(false);
  const [postCrop, setPostCrop] = useState('Tomato');
  const [postVariety, setPostVariety] = useState('Hybrid Vaishali');
  const [postQty, setPostQty] = useState(2000);
  const [postGrade, setPostGrade] = useState('Grade A');
  const [postMinPrice, setPostMinPrice] = useState(28);
  const [postMaxPrice, setPostMaxPrice] = useState(32);
  const [postRequiredDate, setPostRequiredDate] = useState('2026-09-15');
  const [postLocation, setPostLocation] = useState('Vashi APMC Central Hub, Navi Mumbai');
  const [postDeliveryRequired, setPostDeliveryRequired] = useState(true);

  // Offer Modal
  const [selectedFarmerForOffer, setSelectedFarmerForOffer] = useState(null);
  const [offerPrice, setOfferPrice] = useState(30);
  const [offerQty, setOfferQty] = useState(500);

  // Counter Negotiation Modal
  const [activeNegotiateOffer, setActiveNegotiateOffer] = useState(null);
  const [counterPrice, setCounterPrice] = useState('');
  const [counterNote, setCounterNote] = useState('');

  // Delivery Verification Modal
  const [verifyingOrder, setVerifyingOrder] = useState(null);
  const [enteredOtp, setEnteredOtp] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const reqs = await api.getBuyerRequirements(user?.id || 2);
      setRequirements(reqs || []);

      const farmers = await api.getMatchedFarmersForBuyer(1, 'Tomato');
      setMatchedFarmers(farmers || []);

      const ordersData = await api.getOrders(user?.id || 2, 'buyer');
      setOrders(ordersData || []);

      const offersData = await api.getBuyerOffers(user?.id || 2);
      setOffers(offersData || []);

      const whData = await api.getWarehouses();
      setWarehouses(whData || []);

      const marketCrops = await api.getAllAvailableCrops();
      setAvailableMarketplaceCrops(marketCrops || []);
    } catch (err) {
      console.error("Failed to load buyer dashboard data:", err);
    }
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      if (onRequireAuth) onRequireAuth("Sign in or register as a Buyer to publish purchase requirements.");
      setShowPostModal(false);
      return;
    }
    await api.postRequirement({
      buyer_id: user?.id || 2,
      crop_name: postCrop,
      quantity_kg: Number(postQty),
      quality_grade: postGrade,
      max_price_per_kg: Number(postMaxPrice),
      delivery_location: postLocation
    });
    setShowPostModal(false);
    alert(t?.buyer?.requirementPostedSuccess || "Purchase requirement published successfully to Maharashtra farmer network!");
    loadData();
    setActiveTab('requirements');
  };

  const handleSendOfferSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      if (onRequireAuth) onRequireAuth("Sign in or register as a Buyer to send purchase offers.");
      setSelectedFarmerForOffer(null);
      return;
    }
    if (!selectedFarmerForOffer) return;
    await api.sendBuyerOffer({
      buyer_id: user?.id || 2,
      crop_id: selectedFarmerForOffer.crop_id,
      proposed_price_per_kg: Number(offerPrice),
      quantity_kg: Number(offerQty),
      delivery_location: postLocation || 'Vashi APMC Central Hub, Navi Mumbai'
    });
    setSelectedFarmerForOffer(null);
    alert(t?.buyer?.offerSentSuccess || `Purchase offer of ₹${offerPrice}/KG for ${offerQty} KG dispatched to farmer!`);
    loadData();
    setActiveTab('offers');
  };

  const handleAcceptOffer = async (offerId) => {
    if (!user) {
      if (onRequireAuth) onRequireAuth("Sign in or register to accept counter offers.");
      return;
    }
    try {
      const res = await api.acceptBuyerOffer(offerId);
      alert(res.message || "Counter-offer accepted! Order confirmed and escrow safely locked.");
      loadData();
      setActiveTab('orders');
    } catch {
      alert("Failed to accept counter-offer.");
    }
  };

  const handleSendCounter = async (e) => {
    e.preventDefault();
    if (!user) {
      if (onRequireAuth) onRequireAuth("Sign in or register to negotiate offers.");
      setActiveNegotiateOffer(null);
      return;
    }
    if (!counterPrice || !activeNegotiateOffer) return;
    try {
      await api.counterBuyerOffer(
        activeNegotiateOffer.id,
        user?.id || 2,
        Number(counterPrice),
        counterNote
      );
      alert(`Revised counter-offer of ₹${counterPrice}/KG dispatched to farmer!`);
      setActiveNegotiateOffer(null);
      setCounterPrice('');
      setCounterNote('');
      loadData();
    } catch {
      alert("Failed to send counter-offer.");
    }
  };

  const handleVerifyDelivery = async (e) => {
    e.preventDefault();
    if (!verifyingOrder) return;
    try {
      await api.updateTripStatus(verifyingOrder.id, 'DELIVERED', enteredOtp);
      alert(t?.buyer?.escrowReleasedSuccess || "Delivery verified! Escrow payment successfully released to Farmer and Transporter.");
      setVerifyingOrder(null);
      setEnteredOtp('');
      loadData();
    } catch {
      alert("Invalid OTP! Please check OTP with the farmer/transporter.");
    }
  };

  const tabs = [
    { id: 'overview', label: language === 'mr' ? 'अवलोकन' : (language === 'hi' ? 'अवलोकन' : 'Overview'), icon: '📊' },
    { id: 'marketplace', label: t?.buyer?.tabs?.marketplace || '🛒 Marketplace', icon: '🛒', badge: availableMarketplaceCrops.length },
    { id: 'requirements', label: t?.buyer?.activeRequirements || 'Requirements', icon: '📋', badge: requirements.length },
    { id: 'markets', label: t?.nav?.marketDirectory || 'APMC Markets', icon: '🏛️' },
    { id: 'farmers', label: t?.buyer?.matchedFarmers || 'Smart Matches', icon: '👨‍🌾', badge: matchedFarmers.length },
    { id: 'offers', label: t?.buyer?.offersAndCounters || 'Negotiations', icon: '💬', badge: offers.length },
    { id: 'orders', label: language === 'mr' ? 'ऑर्डर आणि वाहतूक' : (language === 'hi' ? 'ऑर्डर व ढुलाई' : 'Orders & Logistics'), icon: '🚚', badge: orders.length },
    { id: 'storage', label: language === 'mr' ? 'शीतगृह' : (language === 'hi' ? 'कोल्ड स्टोरेज' : 'Cold Storage'), icon: '❄️' },
    { id: 'settlement', label: language === 'mr' ? 'बिल व पावत्या' : (language === 'hi' ? 'बिल एवं रसीदें' : 'Settlement & Invoices'), icon: '💳' },
  ];

  return (
    <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      {/* 1. Header & Sourcing Profile */}
      <div className="card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              {user?.name || 'ABC Foods & Retails (Vikram Mehta)'}
            </h1>
            <span className="badge badge-green"><ShieldCheck size={13} /> {t?.buyer?.verifiedEnterprise || "GST Verified Enterprise"}</span>
          </div>
          <div style={{ color: '#64748b', fontSize: '0.82rem', marginTop: '3px' }}>
            {t?.buyer?.title || "Central Procurement Portal"} • {user?.village_or_city || 'Vashi APMC, Navi Mumbai'} • Escrow Clearance Rating: 99.4%
          </div>
        </div>

        <button className="btn btn-primary" onClick={() => setShowPostModal(true)} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
          <Plus size={16} />
          <span>{t?.buyer?.postRequirement || "+ Post Purchase Requirement"}</span>
        </button>
      </div>

      {/* 2. Compact Tab Navigation Bar */}
      <div style={{ 
        display: 'flex', 
        gap: '6px', 
        overflowX: 'auto', 
        paddingBottom: '4px',
        borderBottom: '1px solid #e2e8f0'
      }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '8px',
              fontSize: '0.84rem',
              fontWeight: activeTab === tab.id ? 700 : 500,
              background: activeTab === tab.id ? '#16a34a' : '#ffffff',
              color: activeTab === tab.id ? '#ffffff' : '#475569',
              border: activeTab === tab.id ? '1px solid #16a34a' : '1px solid #e2e8f0',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s ease'
            }}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
            {tab.badge !== undefined && tab.badge > 0 && (
              <span style={{
                background: activeTab === tab.id ? 'rgba(255,255,255,0.25)' : '#f1f5f9',
                color: activeTab === tab.id ? '#ffffff' : '#0f172a',
                padding: '1px 6px',
                borderRadius: '10px',
                fontSize: '0.72rem',
                fontWeight: 700
              }}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* 3. Tab Content Rendering */}

      {/* TAB: Overview */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Quick Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <div className="card" style={{ padding: '16px', borderLeft: '4px solid #2563eb' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{t?.buyer?.activeRequirements || "Active Requirements"}</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>{requirements.length}</div>
              <div style={{ fontSize: '0.72rem', color: '#2563eb', marginTop: '2px' }}>Total volume: {requirements.reduce((a,b) => a + (b.quantity_kg||0), 0).toLocaleString()} KG</div>
            </div>

            <div className="card" style={{ padding: '16px', borderLeft: '4px solid #16a34a' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{t?.buyer?.matchedFarmers || "Smart Farmer Matches"}</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#16a34a', marginTop: '2px' }}>{matchedFarmers.length}</div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>Ready harvest from verified farms</div>
            </div>

            <div className="card" style={{ padding: '16px', borderLeft: '4px solid #d97706' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{t?.buyer?.offersAndCounters || "Active Negotiations"}</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#d97706', marginTop: '2px' }}>{offers.length}</div>
              <div style={{ fontSize: '0.72rem', color: '#d97706', marginTop: '2px' }}>{offers.filter(o => o.status === 'COUNTERED').length} farmer counter-offers</div>
            </div>

            <div className="card" style={{ padding: '16px', borderLeft: '4px solid #9333ea' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{language === 'mr' ? 'सुरक्षित एस्क्रो' : (language === 'hi' ? 'सुरक्षित एस्क्रो' : 'Locked Escrow')}</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#9333ea', marginTop: '2px' }}>
                ₹{orders.reduce((a,b) => a + (b.total_order_amount||0), 0).toLocaleString()}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>{orders.length} shipments en-route</div>
            </div>
          </div>

          {/* Sourcing Summary Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '16px' }}>
            {/* Top Matched Farmers Card */}
            <div className="card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                  🎯 {t?.buyer?.matchedFarmers || "Top Smart Matched Farmers"}
                </h3>
                <button 
                  onClick={() => setActiveTab('farmers')} 
                  style={{ background: 'none', border: 'none', color: '#16a34a', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  View all ({matchedFarmers.length}) →
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {matchedFarmers.slice(0, 2).map(f => (
                  <div key={f.crop_id} style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#0f172a' }}>{f.farmer_name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{f.village} • {f.available_quantity_kg} KG {f.crop_name} ({f.variety})</div>
                      <div style={{ fontSize: '0.8rem', color: '#16a34a', fontWeight: 700, marginTop: '2px' }}>₹{f.expected_price}/KG • {f.quality_grade}</div>
                    </div>
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                      onClick={() => {
                        setSelectedFarmerForOffer(f);
                        setOfferQty(f.available_quantity_kg);
                        setOfferPrice(f.expected_price);
                      }}
                    >
                      <Send size={13} /> {t?.buyer?.sendOffer || "Send Offer"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Market Benchmark Card */}
            <div className="card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                  🏛️ {language === 'mr' ? 'महाराष्ट्रातील थेट बाजार भाव' : (language === 'hi' ? 'महाराष्ट्र लाइव APMC भाव' : 'Live Maharashtra APMC Benchmarks')}
                </h3>
                <button 
                  onClick={() => setActiveTab('markets')} 
                  style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  Explore Directory →
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  { market: 'Pune APMC (Gultekdi)', crop: 'Tomato', rate: 28, arr: '2,840 Qtl', trend: 'RISING' },
                  { market: 'Lasalgaon APMC Main', crop: 'Onion', rate: 26, arr: '14,200 Qtl', trend: 'RISING' },
                  { market: 'Vashi APMC Central Hub', crop: 'Tomato', rate: 32, arr: '3,450 Qtl', trend: 'STABLE' },
                ].map((m, idx) => (
                  <div key={idx} style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0f172a' }}>{m.market}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{m.crop} • Arrivals: {m.arr}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 800, fontSize: '1rem', color: '#16a34a' }}>₹{m.rate}/KG</div>
                      <span className="badge badge-green" style={{ fontSize: '0.68rem', padding: '1px 6px' }}>{m.trend}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Marketplace (Browse Farmer Crop Listings with Instant Offer) */}
      {activeTab === 'marketplace' && (
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                🛒 {t?.buyer?.marketplaceTitle || "Maharashtra Farm Gate Marketplace"}
              </h2>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                Direct farm gate procurement with verified digital quality grade and instant counter-offer bidding
              </div>
            </div>
            <span className="badge badge-green">{availableMarketplaceCrops.length} Lots Available</span>
          </div>

          {/* Filter Bar */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Filter Crop:</span>
            {['All', 'Tomato', 'Onion', 'Potato', 'Wheat', 'Soybean'].map((crp) => (
              <button
                key={crp}
                onClick={async () => {
                  setMarketplaceCropFilter(crp);
                  setMarketplaceLoading(true);
                  const res = await api.getAllAvailableCrops(crp, marketplaceGradeFilter);
                  setAvailableMarketplaceCrops(res);
                  setMarketplaceLoading(false);
                }}
                style={{
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: marketplaceCropFilter === crp ? '1px solid #16a34a' : '1px solid #cbd5e1',
                  background: marketplaceCropFilter === crp ? '#dcfce7' : '#ffffff',
                  color: marketplaceCropFilter === crp ? '#15803d' : '#475569',
                  fontSize: '0.78rem',
                  fontWeight: marketplaceCropFilter === crp ? 700 : 500,
                  cursor: 'pointer'
                }}
              >
                {crp}
              </button>
            ))}

            <div style={{ height: '16px', width: '1px', background: '#cbd5e1', margin: '0 4px' }} />

            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Grade:</span>
            {['All', 'Grade A', 'Grade B'].map((grd) => (
              <button
                key={grd}
                onClick={async () => {
                  setMarketplaceGradeFilter(grd);
                  setMarketplaceLoading(true);
                  const res = await api.getAllAvailableCrops(marketplaceCropFilter, grd);
                  setAvailableMarketplaceCrops(res);
                  setMarketplaceLoading(false);
                }}
                style={{
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: marketplaceGradeFilter === grd ? '1px solid #2563eb' : '1px solid #cbd5e1',
                  background: marketplaceGradeFilter === grd ? '#eff6ff' : '#ffffff',
                  color: marketplaceGradeFilter === grd ? '#1d4ed8' : '#475569',
                  fontSize: '0.78rem',
                  fontWeight: marketplaceGradeFilter === grd ? 700 : 500,
                  cursor: 'pointer'
                }}
              >
                {grd}
              </button>
            ))}
          </div>

          {/* Grid */}
          {marketplaceLoading ? (
            <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>Loading available farm lots...</div>
          ) : availableMarketplaceCrops.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>No crop lots found matching current filters.</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px' }}>
              {availableMarketplaceCrops.map((c) => (
                <div key={c.id} className="card" style={{ padding: '16px', border: '1px solid #e2e8f0', background: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0f172a' }}>{c.name} ({c.variety})</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                          <MapPin size={12} style={{ display: 'inline', marginRight: '3px' }} />
                          {c.village || c.location || 'Pune Farm Cluster'} • Farmer: <strong>{c.farmer_name}</strong>
                        </div>
                      </div>
                      <span className="badge badge-green">{c.quality_grade}</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', background: '#f8fafc', padding: '10px', borderRadius: '6px', margin: '10px 0' }}>
                      <div>
                        <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Available Volume</div>
                        <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>{c.quantity_kg?.toLocaleString()} KG</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Expected Rate</div>
                        <div style={{ fontSize: '1rem', fontWeight: 800, color: '#16a34a' }}>₹{c.expected_price_per_kg}/KG</div>
                      </div>
                    </div>

                    <div style={{ fontSize: '0.76rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>Ready Harvest: <strong>{c.harvest_date || 'Immediate'}</strong></span>
                      <span>• Confidence: <strong>{Math.round((c.quality_confidence || 0.92) * 100)}%</strong></span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px', borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
                    <button
                      className="btn btn-primary"
                      style={{ padding: '7px 14px', fontSize: '0.82rem' }}
                      onClick={() => {
                        setSelectedFarmerForOffer({
                          crop_id: c.id,
                          farmer_name: c.farmer_name,
                          crop_name: c.name,
                          variety: c.variety,
                          village: c.village || c.location,
                          available_quantity_kg: c.quantity_kg,
                          expected_price: c.expected_price_per_kg
                        });
                        setOfferQty(c.quantity_kg);
                        setOfferPrice(c.expected_price_per_kg);
                      }}
                    >
                      <Send size={13} /> {t?.buyer?.sendOffer || "Send Purchase Offer"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: Requirements */}
      {activeTab === 'requirements' && (
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                📋 {t?.buyer?.activeRequirements || "Active Sourcing Requirements"}
              </h2>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                Procurement lots published to verified Maharashtra farmers across all districts
              </div>
            </div>
            <button className="btn btn-primary" onClick={() => setShowPostModal(true)} style={{ padding: '7px 14px', fontSize: '0.82rem' }}>
              <Plus size={15} /> {t?.buyer?.postRequirement || "New Requirement"}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px' }}>
            {requirements.map((req) => (
              <div key={req.id} className="card" style={{ padding: '16px', background: '#f8fafc', borderLeft: '4px solid #2563eb' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0f172a' }}>{req.crop_name}</div>
                    <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '2px' }}>
                      {t?.farmer?.quantity || "Required"}: <strong>{req.quantity_kg.toLocaleString()} KG</strong> • {req.quality_grade}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#16a34a', fontWeight: 700, marginTop: '4px' }}>
                      {t?.buyer?.maxBudget || "Max Budget"}: ₹{req.max_price_per_kg}/KG
                    </div>
                  </div>
                  <span className="badge badge-green">{req.status || 'ACTIVE'}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '8px', borderTop: '1px dashed #cbd5e1', paddingTop: '8px' }}>
                  <MapPin size={12} style={{ display: 'inline', marginRight: '4px' }} />
                  {req.delivery_location}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Markets (Embedded Maharashtra Market Directory) */}
      {activeTab === 'markets' && (
        <div>
          <MarketDirectory language={language} t={t} />
        </div>
      )}

      {/* TAB: Smart Farmer Matches */}
      {activeTab === 'farmers' && (
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                👨‍🌾 {t?.buyer?.matchedFarmers || "Smart Matched Farmers"}
              </h2>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                Matched based on crop, quality grade, proximity, and verified digital harvest certification
              </div>
            </div>
            <span className="badge badge-green">{matchedFarmers.length} Farmers Available</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '14px' }}>
            {matchedFarmers.map((f) => (
              <div key={f.crop_id} className="card" style={{ padding: '16px', background: '#ffffff', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>{f.farmer_name}</span>
                      <span className="badge badge-green">{f.quality_grade}</span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '4px' }}>
                      {t?.farmer?.quantity || "Available"}: <strong>{f.available_quantity_kg.toLocaleString()} KG</strong> {f.crop_name} ({f.variety})
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                      <MapPin size={12} style={{ display: 'inline', marginRight: '3px' }} />
                      {f.village} • {t?.farmer?.expectedPrice || "Expected"}: <strong>₹{f.expected_price}/KG</strong>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#16a34a' }}>
                      {f.match_score}%
                    </div>
                    <span style={{ fontSize: '0.68rem', color: '#64748b' }}>Match Rank</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px', borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
                  <button 
                    className="btn btn-primary" 
                    style={{ padding: '7px 14px', fontSize: '0.82rem' }}
                    onClick={() => {
                      setSelectedFarmerForOffer(f);
                      setOfferQty(f.available_quantity_kg);
                      setOfferPrice(f.expected_price);
                    }}
                  >
                    <Send size={14} /> {t?.buyer?.sendOffer || "Send Purchase Offer"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Offers & Counter-Negotiations */}
      {activeTab === 'offers' && (
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                💬 {t?.buyer?.offersAndCounters || 'Purchase Offers & Counter-Negotiations'}
              </h2>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                {language === 'mr' ? 'थेट शेतकऱ्यांशी दर घासाघीस व एका क्लिकवर सौदा स्वीकृती' : (language === 'hi' ? 'किसानों के साथ मोलभाव और त्वरित सौदा स्वीकृति' : 'Real-time transparent counter-offer negotiation with instant deal confirmation')}
              </div>
            </div>
            <span className="badge badge-amber">{offers.length} {t?.common?.active || "Active"}</span>
          </div>

          {offers.length === 0 ? (
            <div style={{ color: '#64748b', textAlign: 'center', padding: '28px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
              {t?.common?.noData || "No offers sent yet. Browse smart matched farmers to send direct purchase offers."}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '14px' }}>
              {offers.map((off) => {
                const isFarmerCounter = off.status === 'COUNTERED' && off.last_action_by === 'farmer';
                const isBuyerCounter = off.status === 'COUNTERED' && off.last_action_by === 'buyer';
                const isAccepted = off.status === 'ACCEPTED';

                return (
                  <div 
                    key={off.id} 
                    className="card" 
                    style={{ 
                      padding: '16px', 
                      borderLeft: `4px solid ${isFarmerCounter ? '#d97706' : isAccepted ? '#16a34a' : '#2563eb'}`,
                      background: isFarmerCounter ? '#fffbeb' : '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '12px'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '8px' }}>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>
                            {off.farmer_name}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                            {off.farmer_location} • {off.crop_name} {off.crop_variety ? `(${off.crop_variety})` : ''}
                          </div>
                        </div>

                        <div>
                          {isFarmerCounter ? (
                            <span className="badge badge-amber" style={{ fontSize: '0.72rem', padding: '4px 8px' }}>
                              <AlertCircle size={12} /> {t?.buyer?.farmerCountered || "⚡ Farmer Countered"}
                            </span>
                          ) : isBuyerCounter ? (
                            <span className="badge badge-blue" style={{ fontSize: '0.72rem', padding: '4px 8px' }}>
                              <Clock size={12} /> {t?.buyer?.waitingFarmer || "Pending Response"}
                            </span>
                          ) : isAccepted ? (
                            <span className="badge badge-green" style={{ fontSize: '0.72rem', padding: '4px 8px' }}>
                              <CheckCircle size={12} /> {t?.farmer?.accepted || "Deal Confirmed"}
                            </span>
                          ) : (
                            <span className="badge badge-blue" style={{ fontSize: '0.72rem', padding: '4px 8px' }}>
                              <Clock size={12} /> Pending
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', background: isFarmerCounter ? '#fef3c7' : '#f8fafc', padding: '8px 10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div>
                          <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Price/KG</div>
                          <div style={{ fontSize: '1rem', fontWeight: 800, color: isFarmerCounter ? '#d97706' : '#16a34a' }}>
                            ₹{off.proposed_price_per_kg}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Quantity</div>
                          <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
                            {off.quantity_kg} KG
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Total Escrow</div>
                          <div style={{ fontSize: '1rem', fontWeight: 800, color: '#16a34a' }}>
                            ₹{(off.proposed_price_per_kg * off.quantity_kg).toLocaleString()}
                          </div>
                        </div>
                      </div>

                      {/* Negotiation History Timeline */}
                      {off.negotiation_history && off.negotiation_history.length > 0 && (
                        <div style={{ marginTop: '10px' }}>
                          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <History size={11} /> {t?.buyer?.negotiationHistory || 'Negotiation History'}
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', background: isFarmerCounter ? '#fdf6e2' : '#f1f5f9', padding: '6px 8px', borderRadius: '6px', fontSize: '0.75rem' }}>
                            {off.negotiation_history.map((item, idx) => (
                              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px' }}>
                                <span style={{ color: item.sender === 'farmer' ? '#b45309' : '#1d4ed8', fontWeight: 600 }}>
                                  {item.sender === 'farmer' ? '👨‍🌾 Farmer: ' : '🏭 Buyer: '}₹{item.price}/KG
                                  {item.note && <span style={{ color: '#64748b', fontWeight: 400, marginLeft: '4px' }}>— {item.note}</span>}
                                </span>
                                <span style={{ color: '#94a3b8', fontSize: '0.68rem' }}>{item.timestamp || ''}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons for Counter-offers */}
                    {off.status !== 'ACCEPTED' && (
                      <div style={{ display: 'flex', gap: '8px', paddingTop: '8px', borderTop: '1px solid #e2e8f0' }}>
                        {isFarmerCounter && (
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '6px 12px', fontSize: '0.78rem', flex: 1 }}
                            onClick={() => handleAcceptOffer(off.id)}
                          >
                            <CheckCircle size={13} /> {t?.buyer?.acceptCounter || `Accept (₹${off.proposed_price_per_kg}/KG)`}
                          </button>
                        )}
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '6px 12px', fontSize: '0.78rem', flex: isFarmerCounter ? 1 : 'unset', width: isFarmerCounter ? 'auto' : '100%' }}
                          onClick={() => {
                            setActiveNegotiateOffer(off);
                            setCounterPrice(off.proposed_price_per_kg);
                            setCounterNote('');
                          }}
                        >
                          <MessageSquare size={13} /> {isFarmerCounter ? (t?.buyer?.counterOffer || 'Counter') : 'Modify Offer'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: Orders & Logistics */}
      {activeTab === 'orders' && (
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                🚚 {language === 'mr' ? 'सक्रिय वाहतूक आणि सुरक्षित एस्क्रो' : (language === 'hi' ? 'सक्रिय ढुलाई एवं एस्क्रो निपटान' : 'Active Shipments & Escrow Delivery Verification')}
              </h2>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                Funds remain locked safely in escrow until you verify delivery using the driver OTP
              </div>
            </div>
            <span className="badge badge-green">{orders.length} Shipments</span>
          </div>

          {orders.length === 0 ? (
            <div style={{ color: '#64748b', textAlign: 'center', padding: '24px' }}>
              {t?.common?.noData || "No active shipments currently."}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {orders.map((ord) => (
                <div key={ord.id} className="card" style={{ padding: '16px', borderLeft: '4px solid #16a34a', background: '#f8fafc' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
                        Order #{ord.id}: {ord.quantity_kg.toLocaleString()} KG {ord.crop_name}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '2px' }}>
                        Farmer: <strong>{ord.farmer_name}</strong> • Carrier: <strong>{ord.transporter_name}</strong>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#15803d', fontWeight: 700, marginTop: '2px' }}>
                        Total Escrow: ₹{ord.total_order_amount.toLocaleString()} ({ord.escrow_status})
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <span className="badge badge-blue">
                        {ord.order_status}
                      </span>
                      {ord.order_status !== 'DELIVERED' && (
                        <button 
                          className="btn btn-accent" 
                          style={{ padding: '7px 12px', fontSize: '0.78rem' }}
                          onClick={() => setVerifyingOrder(ord)}
                        >
                          <CheckCircle size={13} /> {t?.buyer?.verifyDelivery || "Verify Delivery (OTP)"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: Cold Storage & Warehouses */}
      {activeTab === 'storage' && (
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                ❄️ {language === 'mr' ? 'महाराष्ट्र शीतगृह आणि गोदाम नेटवर्क' : (language === 'hi' ? 'महाराष्ट्र कोल्ड स्टोरेज एवं वेयरहाउस' : 'Maharashtra Cold Storages & Warehouses')}
              </h2>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                Book climate-controlled storage near APMC mandis to avoid distress selling and maintain crop freshness
              </div>
            </div>
            <span className="badge badge-blue">{warehouses.length} Warehouses</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '14px' }}>
            {warehouses.map(wh => (
              <div key={wh.id} className="card" style={{ padding: '16px', background: '#ffffff', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#0f172a' }}>{wh.name}</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                      <MapPin size={12} style={{ display: 'inline', marginRight: '3px' }} />
                      {wh.location}, {wh.district}
                    </div>
                  </div>
                  <span className="badge badge-green">{wh.storage_type}</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', margin: '12px 0', background: '#f8fafc', padding: '8px 10px', borderRadius: '6px' }}>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Available Capacity</div>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#0f172a' }}>{wh.available_capacity_tonnes} / {wh.total_capacity_tonnes} MT</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Daily Rental Rate</div>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#16a34a' }}>₹{wh.daily_rate_per_quintal}/Qtl/day</div>
                  </div>
                </div>

                <div style={{ fontSize: '0.75rem', color: '#475569' }}>
                  Supported Commodities: <strong>{wh.supported_crops}</strong>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
                  <button 
                    className="btn btn-secondary" 
                    style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                    onClick={() => alert(`Direct booking request for ${wh.name} sent to warehouse manager. Phone: +91 98221 00492`)}
                  >
                    Contact & Reserve Space
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      
      {/* TAB: Settlement & Invoices */}
      {activeTab === 'settlement' && (
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                💳 {language === 'mr' ? 'खरेदी पावत्या आणि एस्क्रो सेटलमेंट' : (language === 'hi' ? 'खरीद रसीदें एवं एस्क्रो निपटान' : 'Procurement Receipts & Escrow Settlement Statements')}
              </h2>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                Audited digital invoices detailing crop procurement value, haulage fare, and escrow clearance
              </div>
            </div>
            <span className="badge badge-green">100% Tax & Mandi Compliant</span>
          </div>

          {orders.length === 0 ? (
            <div style={{ color: '#64748b', textAlign: 'center', padding: '24px' }}>
              No settlement statements generated yet. Complete an order to view invoices.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {orders.map((ord) => (
                <div key={ord.id} className="card" style={{ padding: '18px', background: '#f8fafc', borderLeft: '4px solid #16a34a' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
                    <div>
                      <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                        Tax Invoice / Escrow Voucher #{ord.id}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                        Seller Farmer: <strong>{ord.farmer_name}</strong> • Carrier: <strong>{ord.transporter_name}</strong>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className="badge badge-green" style={{ fontSize: '0.75rem' }}>Escrow {ord.escrow_status}</span>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#16a34a', marginTop: '4px' }}>
                        ₹{ord.total_order_amount.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px', marginTop: '12px', fontSize: '0.82rem' }}>
                    <div style={{ background: '#fff', padding: '8px 12px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                      <span style={{ color: '#64748b' }}>Crop Total:</span>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>₹{ord.crop_total_amount.toLocaleString()} ({ord.quantity_kg} kg @ ₹{ord.crop_price_per_kg}/kg)</div>
                    </div>
                    <div style={{ background: '#fff', padding: '8px 12px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                      <span style={{ color: '#64748b' }}>Haulage / Transport Fee:</span>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>₹{ord.transport_fee.toLocaleString()}</div>
                    </div>
                    <div style={{ background: '#fff', padding: '8px 12px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                      <span style={{ color: '#64748b' }}>Delivery OTP:</span>
                      <div style={{ fontWeight: 700, color: '#2563eb' }}>{ord.delivery_otp}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: Post Requirement Form (Complete Section 12 Specification) */}
      {showPostModal && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in" style={{ maxWidth: '580px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                🏭 {t?.buyer?.postRequirement || "Publish Purchase Requirement"}
              </h3>
              <button 
                onClick={() => setShowPostModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#94a3b8' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePostSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Crop & Variety */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label className="form-label">{t?.common?.selectCrop || "Crop Name"}</label>
                  <select 
                    className="form-input"
                    value={postCrop}
                    onChange={(e) => setPostCrop(e.target.value)}
                  >
                    <option value="Tomato">Tomato (टमाटर / टोमॅटो)</option>
                    <option value="Onion">Onion (प्याज / कांदा)</option>
                    <option value="Potato">Potato (आलू / बटाटा)</option>
                    <option value="Wheat">Wheat (गेहूं / गहू)</option>
                    <option value="Soybean">Soybean (सोयाबीन)</option>
                    <option value="Cotton">Cotton (कपास / कापूस)</option>
                    <option value="Pomegranate">Pomegranate (अनार / डाळिंब)</option>
                    <option value="Grapes">Grapes (अंगूर / द्राक्षे)</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">{language === 'mr' ? 'वाण / प्रकार' : (language === 'hi' ? 'किस्म / वैरायटी' : 'Crop Variety')}</label>
                  <input 
                    type="text"
                    className="form-input"
                    value={postVariety}
                    onChange={(e) => setPostVariety(e.target.value)}
                    placeholder="e.g. Hybrid Vaishali, Garva, Sharbati"
                  />
                </div>
              </div>

              {/* Quantity & Grade */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label className="form-label">{t?.farmer?.quantity || "Required Quantity"} (KG)</label>
                  <input 
                    type="number"
                    className="form-input"
                    value={postQty}
                    onChange={(e) => setPostQty(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="form-label">{t?.farmer?.quality || "Quality Grade"}</label>
                  <select 
                    className="form-input"
                    value={postGrade}
                    onChange={(e) => setPostGrade(e.target.value)}
                  >
                    <option value="Grade A">Grade A (Export / Super Premium)</option>
                    <option value="Grade B">Grade B (Standard Commercial)</option>
                    <option value="Grade C">Grade C (Processing / Local)</option>
                  </select>
                </div>
              </div>

              {/* Price Range */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label className="form-label">{language === 'mr' ? 'अपेक्षित किमान दर (₹/KG)' : 'Min Price Range (₹/KG)'}</label>
                  <input 
                    type="number"
                    className="form-input"
                    value={postMinPrice}
                    onChange={(e) => setPostMinPrice(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="form-label">{t?.buyer?.maxBudget || "Max Budget (₹/KG)"}</label>
                  <input 
                    type="number"
                    className="form-input"
                    value={postMaxPrice}
                    onChange={(e) => setPostMaxPrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Required Date & Delivery Option */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label className="form-label">{language === 'mr' ? 'आवश्यक तारीख' : (language === 'hi' ? 'अपेक्षित तारीख' : 'Required Delivery Date')}</label>
                  <input 
                    type="date"
                    className="form-input"
                    value={postRequiredDate}
                    onChange={(e) => setPostRequiredDate(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="form-label">{language === 'mr' ? 'डिलिव्हरी आवश्यक आहे?' : 'Delivery Required?'}</label>
                  <select 
                    className="form-input"
                    value={postDeliveryRequired ? "YES" : "NO"}
                    onChange={(e) => setPostDeliveryRequired(e.target.value === "YES")}
                  >
                    <option value="YES">Yes, Delivered to my Warehouse</option>
                    <option value="NO">No, Farm Gate Pickup</option>
                  </select>
                </div>
              </div>

              {/* Delivery Location */}
              <div>
                <label className="form-label">{t?.common?.location || "Delivery Location / Central Hub"}</label>
                <input 
                  type="text"
                  className="form-input"
                  value={postLocation}
                  onChange={(e) => setPostLocation(e.target.value)}
                  placeholder="e.g. Vashi APMC Sector 19, Navi Mumbai"
                  required
                />
              </div>

              <div style={{ background: '#f0fdf4', padding: '10px 12px', borderRadius: '8px', fontSize: '0.8rem', color: '#15803d', border: '1px solid #bbf7d0' }}>
                Total Estimated Commitment: <strong>₹{(Number(postMaxPrice) * Number(postQty)).toLocaleString()}</strong> (Funds placed in escrow only upon mutual counter-offer agreement)
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowPostModal(false)}>
                  {t?.common?.cancel || "Cancel"}
                </button>
                <button type="submit" className="btn btn-primary">
                  {t?.common?.submit || "Publish Requirement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Send Direct Offer */}
      {selectedFarmerForOffer && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '8px', color: '#0f172a' }}>
              🤝 {t?.buyer?.sendOffer || "Send Purchase Offer"} ({selectedFarmerForOffer.farmer_name})
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 12px 0' }}>
              Crop: <strong>{selectedFarmerForOffer.crop_name} ({selectedFarmerForOffer.variety})</strong> • Location: {selectedFarmerForOffer.village}
            </p>

            <form onSubmit={handleSendOfferSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label className="form-label">{t?.farmer?.quantity || "Quantity"} (KG)</label>
                  <input 
                    type="number"
                    className="form-input"
                    value={offerQty}
                    onChange={(e) => setOfferQty(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="form-label">{t?.farmer?.expectedPrice || "Offer Price"} (₹/KG)</label>
                  <input 
                    type="number"
                    className="form-input"
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ background: '#f0fdf4', padding: '10px', borderRadius: '8px', fontSize: '0.82rem', color: '#15803d', border: '1px solid #bbf7d0' }}>
                {t?.common?.total || "Total Escrow Commitment"}: <strong>₹{(Number(offerPrice) * Number(offerQty) || 0).toLocaleString()}</strong> + Transport ₹1,200
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setSelectedFarmerForOffer(null)}>
                  {t?.common?.cancel || "Cancel"}
                </button>
                <button type="submit" className="btn btn-primary">
                  {t?.buyer?.sendOffer || "Dispatch Offer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Delivery Clearance OTP */}
      {verifyingOrder && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '8px', color: '#0f172a' }}>
              🛡️ {t?.buyer?.verifyModalTitle || "Verify Crop Delivery & Release Escrow"}
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 12px 0' }}>
              Confirm receipt of <strong>{verifyingOrder.quantity_kg.toLocaleString()} KG {verifyingOrder.crop_name}</strong> from farmer <strong>{verifyingOrder.farmer_name}</strong>.
            </p>

            <form onSubmit={handleVerifyDelivery} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label className="form-label">{t?.buyer?.enterOtpPrompt || "Enter Delivery OTP (Demo: 4829)"}</label>
                <input 
                  type="text"
                  className="form-input"
                  placeholder="4829"
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value)}
                  required
                />
              </div>

              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '10px', borderRadius: '8px', fontSize: '0.8rem', color: '#15803d' }}>
                Releasing ₹{verifyingOrder.crop_total_amount.toLocaleString()} to Farmer + ₹{verifyingOrder.transport_fee} to Carrier.
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setVerifyingOrder(null)}>
                  {t?.common?.cancel || "Cancel"}
                </button>
                <button type="submit" className="btn btn-primary">
                  {t?.buyer?.releaseEscrowBtn || "Confirm & Release Funds"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: Counter Negotiation Modal */}
      {activeNegotiateOffer && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '8px', color: '#0f172a' }}>
              💬 {t?.buyer?.counterOffer || "Counter-Offer"} ({activeNegotiateOffer.farmer_name})
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 8px 0' }}>
              Farm: <strong>{activeNegotiateOffer.farmer_location}</strong> • Crop: <strong>{activeNegotiateOffer.crop_name} ({activeNegotiateOffer.quantity_kg} KG)</strong>
            </p>
            <div style={{ background: '#fef3c7', border: '1px solid #fde68a', padding: '8px 10px', borderRadius: '8px', fontSize: '0.82rem', color: '#92400e', marginBottom: '10px' }}>
              {t?.farmer?.expectedPrice || "Current Price"}: <strong>₹{activeNegotiateOffer.proposed_price_per_kg}/KG</strong>
            </div>

            <form onSubmit={handleSendCounter} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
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

              <div>
                <label className="form-label">{language === 'mr' ? 'शेतकऱ्यासाठी संदेश (पर्यायी)' : (language === 'hi' ? 'किसान के लिए संदेश (वैकल्पिक)' : 'Message / Note for Farmer (Optional)')}</label>
                <input 
                  type="text"
                  className="form-input"
                  value={counterNote}
                  onChange={(e) => setCounterNote(e.target.value)}
                  placeholder="e.g. Ready for prompt next-day dispatch"
                />
              </div>

              <div style={{ background: '#f0fdf4', padding: '10px', borderRadius: '8px', fontSize: '0.82rem', color: '#15803d', border: '1px solid #bbf7d0' }}>
                {t?.common?.total || "Revised Total Escrow Payout"}: <strong>₹{(Number(counterPrice) * activeNegotiateOffer.quantity_kg || 0).toLocaleString()}</strong> + Transport ₹1,200
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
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
