import React, { useState, useEffect } from 'react';
import { 
  Building2, Plus, ShieldCheck, Sparkles, Send, CheckCircle, 
  MapPin, Scale, DollarSign, Truck, AlertCircle, FileText,
  MessageSquare, Clock, History
} from 'lucide-react';
import { api } from '../services/api';
import { translations } from '../translations';

export default function BuyerDashboard({ user, language = 'en', t: propT }) {
  const [requirements, setRequirements] = useState([]);
  const [matchedFarmers, setMatchedFarmers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [offers, setOffers] = useState([]);

  const t = propT || translations[language] || translations.en;

  // Modals & Form states
  const [showPostModal, setShowPostModal] = useState(false);
  const [postCrop, setPostCrop] = useState('Tomato');
  const [postQty, setPostQty] = useState(2000);
  const [postGrade, setPostGrade] = useState('Grade A');
  const [postMaxPrice, setPostMaxPrice] = useState(32);
  const [postLocation, setPostLocation] = useState('Vashi APMC Central Hub, Mumbai');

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
    const reqs = await api.getBuyerRequirements(user?.id || 2);
    setRequirements(reqs);

    const farmers = await api.getMatchedFarmersForBuyer(1, 'Tomato');
    setMatchedFarmers(farmers);

    const ordersData = await api.getOrders(user?.id || 2, 'buyer');
    setOrders(ordersData);

    const offersData = await api.getBuyerOffers(user?.id || 2);
    setOffers(offersData || []);
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    await api.postRequirement({
      buyer_id: user?.id || 2,
      crop_name: postCrop,
      quantity_kg: Number(postQty),
      quality_grade: postGrade,
      max_price_per_kg: Number(postMaxPrice),
      delivery_location: postLocation
    });
    setShowPostModal(false);
    alert(t?.buyer?.requirementPostedSuccess || "Requirement posted successfully!");
    loadData();
  };

  const handleSendOfferSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFarmerForOffer) return;
    await api.sendBuyerOffer({
      buyer_id: user?.id || 2,
      crop_id: selectedFarmerForOffer.crop_id,
      proposed_price_per_kg: Number(offerPrice),
      quantity_kg: Number(offerQty),
      delivery_location: 'Vashi APMC Central Hub, Mumbai'
    });
    setSelectedFarmerForOffer(null);
    alert(t?.buyer?.offerSentSuccess || `Offer of ₹${offerPrice}/KG for ${offerQty} KG dispatched to farmer!`);
    loadData();
  };

  const handleAcceptOffer = async (offerId) => {
    try {
      const res = await api.acceptBuyerOffer(offerId);
      alert(res.message || "Counter-offer accepted! Order created and Escrow deposited.");
      loadData();
    } catch {
      alert("Failed to accept counter-offer.");
    }
  };

  const handleSendCounter = async (e) => {
    e.preventDefault();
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
      alert(t?.buyer?.escrowReleasedSuccess || "Delivery verified and Escrow payment successfully released to Farmer and Transporter!");
      setVerifyingOrder(null);
      setEnteredOtp('');
      loadData();
    } catch {
      alert("Invalid OTP! Check OTP with the farmer/transporter.");
    }
  };

  return (
    <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Buyer Profile & Sourcing Header */}
      <div className="card" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0 }}>
              {user?.name || 'ABC Foods & Retails (Vikram Mehta)'}
            </h1>
            <span className="badge badge-green"><ShieldCheck size={14} /> {t?.buyer?.verifiedEnterprise || "GST Verified Enterprise"}</span>
          </div>
          <div style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '4px' }}>
            {t?.buyer?.title || "Central Procurement"} • {user?.village_or_city || 'Vashi APMC, Navi Mumbai'} • Escrow Clearance Rating: 99.4%
          </div>
        </div>

        <button className="btn btn-primary" onClick={() => setShowPostModal(true)}>
          <Plus size={18} />
          <span>{t?.buyer?.postRequirement || "+ Post Requirement"}</span>
        </button>
      </div>

      {/* 2. Active Requirements & AI Matched Farmers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px' }}>
        
        {/* Active Requirements */}
        <div className="card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px' }}>
            📋 {t?.buyer?.activeRequirements || "Active Sourcing Requirements"}
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {requirements.map((req) => (
              <div key={req.id} className="card" style={{ padding: '16px', background: '#f8fafc', borderLeft: '4px solid #2563eb' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0f172a' }}>{req.crop_name}</div>
                    <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '2px' }}>
                      {t?.farmer?.quantity || "Required"}: <strong>{req.quantity_kg.toLocaleString()} {t?.common?.kg || 'KG'}</strong> • {req.quality_grade}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#16a34a', fontWeight: 700, marginTop: '2px' }}>
                      {t?.buyer?.maxBudget || "Max Budget"}: ₹{req.max_price_per_kg}/{t?.common?.kg || 'KG'}
                    </div>
                  </div>
                  <span className="badge badge-green">{req.status}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '8px' }}>
                  {t?.common?.location || "Warehouse"}: {req.delivery_location}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Matched Farmers */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={18} color="#16a34a" />
              <span>{t?.buyer?.matchedFarmers || "AI Matched Farmers (Ready Harvest)"}</span>
            </h2>
            <span className="badge badge-green">{t?.buyer?.matchScore || "Match Rank"}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {matchedFarmers.map((f) => (
              <div key={f.crop_id} className="card" style={{ padding: '16px', background: '#ffffff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>{f.farmer_name}</span>
                      <span className="badge badge-green">{f.quality_grade}</span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '4px' }}>
                      {t?.farmer?.quantity || "Available"}: <strong>{f.available_quantity_kg} {t?.common?.kg || 'KG'}</strong> {f.crop_name} ({f.variety})
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                      {t?.common?.location || "Farm"}: {f.village} • {t?.farmer?.expectedPrice || "Expected"}: ₹{f.expected_price}/{t?.common?.kg || 'KG'}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#16a34a' }}>
                      {f.match_score}%
                    </div>
                    <span style={{ fontSize: '0.7rem', color: '#64748b' }}>AI Match</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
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

      </div>

      {/* 3. Sent Offers & Counter-Negotiations */}
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
              <MessageSquare size={18} color="#d97706" />
              <span>{t?.buyer?.offersAndCounters || 'Sent Offers & Counter-Negotiations'}</span>
            </h2>
            <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
              {language === 'mr' ? 'शेतकऱ्यांशी थेट घासाघीस आणि एका क्लिकवर सौदा निश्चिती' : (language === 'hi' ? 'किसानों के साथ रीयल-टाइम मोलभाव और त्वरित सौदा' : 'Real-time negotiation inbox with instant farmer counter-offers and one-click deal confirmation')}
            </div>
          </div>
          <span className="badge badge-amber">{offers.length} {t?.common?.active || "Active"}</span>
        </div>

        {offers.length === 0 ? (
          <div style={{ color: '#64748b', textAlign: 'center', padding: '28px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
            {t?.common?.noData || "No offers or active counter-negotiations sent yet. Find matched farmers above to send direct offers."}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '16px' }}>
            {offers.map((off) => {
              const isFarmerCounter = off.status === 'COUNTERED' && off.last_action_by === 'farmer';
              const isBuyerCounter = off.status === 'COUNTERED' && off.last_action_by === 'buyer';
              const isAccepted = off.status === 'ACCEPTED';

              return (
                <div 
                  key={off.id} 
                  className="card" 
                  style={{ 
                    padding: '18px', 
                    borderLeft: `4px solid ${isFarmerCounter ? '#d97706' : isAccepted ? '#16a34a' : '#2563eb'}`,
                    background: isFarmerCounter ? '#fffbeb' : '#ffffff',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '14px'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '10px' }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0f172a' }}>
                          {off.farmer_name}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
                          {t?.common?.location || "Farm"}: {off.farmer_location} • {off.crop_name} {off.crop_variety ? `(${off.crop_variety})` : ''}
                        </div>
                      </div>

                      <div>
                        {isFarmerCounter ? (
                          <span className="badge badge-amber" style={{ fontSize: '0.75rem', padding: '5px 10px' }}>
                            <AlertCircle size={13} /> {t?.buyer?.farmerCountered || "⚡ Farmer Countered"}
                          </span>
                        ) : isBuyerCounter ? (
                          <span className="badge badge-blue" style={{ fontSize: '0.75rem', padding: '5px 10px' }}>
                            <Clock size={13} /> {t?.buyer?.waitingFarmer || "Pending Farmer Response"}
                          </span>
                        ) : isAccepted ? (
                          <span className="badge badge-green" style={{ fontSize: '0.75rem', padding: '5px 10px' }}>
                            <CheckCircle size={13} /> {t?.farmer?.accepted || "Deal Accepted & Locked"}
                          </span>
                        ) : (
                          <span className="badge badge-blue" style={{ fontSize: '0.75rem', padding: '5px 10px' }}>
                            <Clock size={13} /> {t?.buyer?.waitingFarmer || "Pending Farmer Response"}
                          </span>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', background: isFarmerCounter ? '#fef3c7' : '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div>
                        <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{t?.farmer?.expectedPrice || "Price"}</div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: isFarmerCounter ? '#d97706' : '#16a34a' }}>
                          ₹{off.proposed_price_per_kg}/{t?.common?.kg || 'KG'}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{t?.farmer?.quantity || "Quantity"}</div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                          {off.quantity_kg} {t?.common?.kg || 'KG'}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{t?.common?.total || "Total Escrow"}</div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#16a34a' }}>
                          ₹{(off.proposed_price_per_kg * off.quantity_kg).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {/* Negotiation History Timeline */}
                    {off.negotiation_history && off.negotiation_history.length > 0 && (
                      <div style={{ marginTop: '12px' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <History size={12} /> {t?.buyer?.negotiationHistory || 'Negotiation Timeline'}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', background: isFarmerCounter ? '#fdf6e2' : '#f1f5f9', padding: '8px 10px', borderRadius: '6px', fontSize: '0.78rem' }}>
                          {off.negotiation_history.map((item, idx) => (
                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                              <span style={{ color: item.sender === 'farmer' ? '#b45309' : '#1d4ed8', fontWeight: 600 }}>
                                {item.sender === 'farmer' ? (t?.buyer?.farmerCounter || '👨‍🌾 Farmer Counter') : (t?.buyer?.buyerOffer || '🏭 Buyer Offer')}: ₹{item.price}/{t?.common?.kg || 'KG'}
                                {item.note && <span style={{ color: '#64748b', fontWeight: 400, marginLeft: '6px' }}>— {item.note}</span>}
                              </span>
                              <span style={{ color: '#94a3b8', fontSize: '0.7rem' }}>{item.timestamp || ''}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons for Counter-offers */}
                  {off.status !== 'ACCEPTED' && (
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid #e2e8f0' }}>
                      {isFarmerCounter && (
                        <button 
                          className="btn btn-primary" 
                          style={{ padding: '7px 14px', fontSize: '0.82rem', flex: 1 }}
                          onClick={() => handleAcceptOffer(off.id)}
                        >
                          <CheckCircle size={14} /> {t?.buyer?.acceptCounter || `Accept Counter (₹${off.proposed_price_per_kg}/KG)`}
                        </button>
                      )}
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '7px 14px', fontSize: '0.82rem', flex: isFarmerCounter ? 1 : 'unset', width: isFarmerCounter ? 'auto' : '100%' }}
                        onClick={() => {
                          setActiveNegotiateOffer(off);
                          setCounterPrice(off.proposed_price_per_kg);
                          setCounterNote('');
                        }}
                      >
                        <MessageSquare size={14} /> {isFarmerCounter ? (t?.buyer?.counterOffer || 'Counter Again') : (t?.farmer?.negotiate || 'Modify / Re-counter Offer')}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Orders & Escrow Clearance */}
      <div className="card" style={{ padding: '24px' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px' }}>
          🚚 {language === 'mr' ? 'सक्रिय वाहतूक आणि एस्क्रो डिलिव्हरी पडताळणी' : (language === 'hi' ? 'सक्रिय ढुलाई एवं एस्क्रो डिलीवरी सत्यापन' : 'Active Shipments & Escrow Delivery Clearance')}
        </h2>

        {orders.length === 0 ? (
          <div style={{ color: '#64748b', textAlign: 'center', padding: '24px' }}>
            {t?.common?.noData || "No active shipments currently."}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {orders.map((ord) => (
              <div key={ord.id} className="card" style={{ padding: '18px', borderLeft: '4px solid #16a34a', background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                      Order #{ord.id}: {ord.quantity_kg} {t?.common?.kg || 'KG'} {ord.crop_name}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '4px' }}>
                      Farmer: <strong>{ord.farmer_name}</strong> • Transporter: <strong>{ord.transporter_name}</strong>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#15803d', fontWeight: 700, marginTop: '4px' }}>
                      Escrow: ₹{ord.total_order_amount.toLocaleString()} ({ord.escrow_status})
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span className="badge badge-blue">
                      {t?.common?.status || "Status"}: {ord.order_status}
                    </span>
                    {ord.order_status !== 'DELIVERED' && (
                      <button 
                        className="btn btn-accent" 
                        style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                        onClick={() => setVerifyingOrder(ord)}
                      >
                        <CheckCircle size={14} /> {t?.buyer?.verifyDelivery || "Verify Delivery (Enter OTP)"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL 1: Post Requirement */}
      {showPostModal && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '16px', color: '#0f172a' }}>
              🏭 {t?.buyer?.postRequirement || "Post Requirement"}
            </h3>

            <form onSubmit={handlePostSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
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
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label className="form-label">{t?.farmer?.quantity || "Required Volume"} (KG)</label>
                  <input 
                    type="number"
                    className="form-input"
                    value={postQty}
                    onChange={(e) => setPostQty(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="form-label">{t?.buyer?.maxBudget || "Max Budget"} (₹/KG)</label>
                  <input 
                    type="number"
                    className="form-input"
                    value={postMaxPrice}
                    onChange={(e) => setPostMaxPrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="form-label">{t?.farmer?.quality || "Required Quality Grade"}</label>
                <select 
                  className="form-input"
                  value={postGrade}
                  onChange={(e) => setPostGrade(e.target.value)}
                >
                  <option value="Grade A">Grade A (Export / Premium)</option>
                  <option value="Grade B">Grade B (Processing / Standard)</option>
                  <option value="Grade C">Grade C (Local Market)</option>
                </select>
              </div>

              <div>
                <label className="form-label">{t?.common?.location || "Delivery Location / Warehouse"}</label>
                <input 
                  type="text"
                  className="form-input"
                  value={postLocation}
                  onChange={(e) => setPostLocation(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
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
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '12px', color: '#0f172a' }}>
              🤝 {t?.buyer?.sendOffer || "Send Purchase Offer"} ({selectedFarmerForOffer.farmer_name})
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
              Crop: <strong>{selectedFarmerForOffer.crop_name} ({selectedFarmerForOffer.variety})</strong> • Location: {selectedFarmerForOffer.village}
            </p>

            <form onSubmit={handleSendOfferSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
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

              <div style={{ background: '#f0fdf4', padding: '12px', borderRadius: '8px', fontSize: '0.85rem', color: '#15803d', border: '1px solid #bbf7d0' }}>
                {t?.common?.total || "Total Escrow Commitment"}: <strong>₹{(Number(offerPrice) * Number(offerQty) || 0).toLocaleString()}</strong> + Transport ₹1,200
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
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
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '12px', color: '#0f172a' }}>
              🛡️ {t?.buyer?.verifyModalTitle || "Verify Crop Delivery & Release Escrow"}
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
              Confirm receipt of <strong>{verifyingOrder.quantity_kg} {t?.common?.kg || 'KG'} {verifyingOrder.crop_name}</strong> from farmer <strong>{verifyingOrder.farmer_name}</strong>.
            </p>

            <form onSubmit={handleVerifyDelivery} style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' }}>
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

              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '12px', borderRadius: '8px', fontSize: '0.82rem', color: '#15803d' }}>
                Releasing ₹{verifyingOrder.crop_total_amount.toLocaleString()} to Farmer + ₹{verifyingOrder.transport_fee} to Transporter.
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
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
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '12px', color: '#0f172a' }}>
              💬 {t?.buyer?.counterOffer || "Counter-Offer"} ({activeNegotiateOffer.farmer_name})
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
              Farm: <strong>{activeNegotiateOffer.farmer_location}</strong> • Crop: <strong>{activeNegotiateOffer.crop_name} ({activeNegotiateOffer.quantity_kg} {t?.common?.kg || 'KG'})</strong>
            </p>
            <div style={{ background: '#fef3c7', border: '1px solid #fde68a', padding: '10px 12px', borderRadius: '8px', fontSize: '0.85rem', color: '#92400e', marginTop: '10px' }}>
              {t?.farmer?.expectedPrice || "Current Price"}: <strong>₹{activeNegotiateOffer.proposed_price_per_kg}/{t?.common?.kg || 'KG'}</strong>
            </div>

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

              <div style={{ background: '#f0fdf4', padding: '12px', borderRadius: '8px', fontSize: '0.85rem', color: '#15803d', border: '1px solid #bbf7d0' }}>
                {t?.common?.total || "Revised Total Escrow Payout"}: <strong>₹{(Number(counterPrice) * activeNegotiateOffer.quantity_kg || 0).toLocaleString()}</strong> + Transport ₹1,200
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
