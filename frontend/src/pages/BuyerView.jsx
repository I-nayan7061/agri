import React, { useState, useEffect } from 'react';
import { 
  Building2, Plus, ShieldCheck, Sparkles, Send, CheckCircle, 
  MapPin, Scale, DollarSign, Truck, AlertCircle, FileText,
  MessageSquare, Clock, History
} from 'lucide-react';
import { api } from '../services/api';

export default function BuyerView({ t, language }) {
  const [requirements, setRequirements] = useState([]);
  const [matchedFarmers, setMatchedFarmers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [offers, setOffers] = useState([]);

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
    const reqs = await api.getBuyerRequirements(2);
    setRequirements(reqs);

    const farmers = await api.getMatchedFarmersForBuyer(1, 'Tomato');
    setMatchedFarmers(farmers);

    const ordersData = await api.getOrders(2, 'buyer');
    setOrders(ordersData);

    const offersData = await api.getBuyerOffers(2);
    setOffers(offersData || []);
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    await api.postRequirement({
      buyer_id: 2,
      crop_name: postCrop,
      quantity_kg: Number(postQty),
      quality_grade: postGrade,
      max_price_per_kg: Number(postMaxPrice),
      delivery_location: postLocation
    });
    setShowPostModal(false);
    loadData();
  };

  const handleSendOfferSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFarmerForOffer) return;
    await api.sendBuyerOffer({
      buyer_id: 2,
      crop_id: selectedFarmerForOffer.crop_id,
      proposed_price_per_kg: Number(offerPrice),
      quantity_kg: Number(offerQty),
      delivery_location: 'Vashi APMC Central Hub, Mumbai'
    });
    setSelectedFarmerForOffer(null);
    alert(`Offer of ₹${offerPrice}/KG for ${offerQty} KG dispatched to farmer!`);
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
        2,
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
      alert("Delivery verified and Escrow payment successfully released to Farmer and Transporter!");
      setVerifyingOrder(null);
      setEnteredOtp('');
      loadData();
    } catch {
      alert("Invalid OTP! Check OTP with the farmer/transporter.");
    }
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Buyer Profile & Summary */}
      <div className="glass-panel" style={{ padding: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>ABC Foods & Retails (Vikram Mehta)</h2>
            <span className="badge-green"><ShieldCheck size={14} /> GST Verified Enterprise</span>
          </div>
          <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '4px' }}>
            Central Procurement Hub • Vashi APMC, Navi Mumbai • Total Orders: 6 • Escrow Rating: 99.4%
          </div>
        </div>

        <button className="btn-primary" onClick={() => setShowPostModal(true)}>
          <Plus size={18} />
          <span>{t.buyer.postRequirement}</span>
        </button>
      </div>

      {/* 2. Active Requirements & AI Matched Farmers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px' }}>
        
        {/* Active Sourcing Requirements */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>
            📋 {t.buyer.activeRequirements}
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {requirements.map((req) => (
              <div key={req.id} className="glass-card" style={{ padding: '16px', borderLeft: '4px solid #3b82f6' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{req.crop_name}</div>
                    <div style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '2px' }}>
                      Requirement: <strong>{req.quantity_kg.toLocaleString()} KG</strong> • {req.quality_grade}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#34d399', fontWeight: 700, marginTop: '2px' }}>
                      Max Target Price: ₹{req.max_price_per_kg}/KG
                    </div>
                  </div>
                  <span className="badge-green">{req.status}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '8px' }}>
                  Destination: {req.delivery_location}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Matched Farmers Ready Lot */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={18} color="#10b981" />
              <span>{t.buyer.matchedFarmers}</span>
            </h3>
            <span className="badge-green">AI Compatibility Rank</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {matchedFarmers.map((f) => (
              <div key={f.crop_id} className="glass-card" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontWeight: 700, fontSize: '1rem' }}>{f.farmer_name}</span>
                      <span className="badge-green">{f.quality_grade}</span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '4px' }}>
                      Available: <strong>{f.available_quantity_kg} KG</strong> {f.crop_name} ({f.variety})
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '2px' }}>
                      Farm: {f.village} • Expected: ₹{f.expected_price}/KG
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#34d399' }}>
                      {f.match_score}%
                    </div>
                    <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>AI Match</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
                  <button 
                    className="btn-primary" 
                    style={{ padding: '7px 14px', fontSize: '0.82rem' }}
                    onClick={() => {
                      setSelectedFarmerForOffer(f);
                      setOfferQty(f.available_quantity_kg);
                      setOfferPrice(f.expected_price);
                    }}
                  >
                    <Send size={14} /> {t.buyer.sendOffer}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* 3. Sent Offers & Counter-Negotiations */}
      <div className="glass-panel" style={{ padding: '22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
              <MessageSquare size={18} color="#f59e0b" />
              <span>{t.buyer.offersAndCounters || 'Sent Offers & Counter-Negotiations'}</span>
            </h3>
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '2px' }}>
              Real-time negotiation inbox with instant farmer counter-offers
            </div>
          </div>
          <span className="badge-amber">{offers.length} Active Offers</span>
        </div>

        {offers.length === 0 ? (
          <div style={{ color: '#94a3b8', textAlign: 'center', padding: '24px' }}>
            No offers or active counter-negotiations sent yet.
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
                  className="glass-card" 
                  style={{ 
                    padding: '18px', 
                    borderLeft: `4px solid ${isFarmerCounter ? '#f59e0b' : isAccepted ? '#10b981' : '#3b82f6'}`,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '14px'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '10px' }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                          {off.farmer_name}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '2px' }}>
                          Farm: {off.farmer_location} • Crop: <strong>{off.crop_name}</strong> {off.crop_variety ? `(${off.crop_variety})` : ''}
                        </div>
                      </div>

                      <div>
                        {isFarmerCounter ? (
                          <span className="badge-amber" style={{ fontSize: '0.75rem', padding: '5px 10px' }}>
                            <AlertCircle size={13} /> ⚡ Farmer Countered
                          </span>
                        ) : isBuyerCounter ? (
                          <span className="badge-blue" style={{ fontSize: '0.75rem', padding: '5px 10px' }}>
                            <Clock size={13} /> Buyer Countered
                          </span>
                        ) : isAccepted ? (
                          <span className="badge-green" style={{ fontSize: '0.75rem', padding: '5px 10px' }}>
                            <CheckCircle size={13} /> Deal Accepted & Locked
                          </span>
                        ) : (
                          <span className="badge-blue" style={{ fontSize: '0.75rem', padding: '5px 10px' }}>
                            <Clock size={13} /> Pending Farmer Response
                          </span>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', background: 'rgba(255,255,255,0.04)', padding: '10px', borderRadius: '8px' }}>
                      <div>
                        <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Current Price</div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: isFarmerCounter ? '#f59e0b' : '#34d399' }}>
                          ₹{off.proposed_price_per_kg}/KG
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Quantity</div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                          {off.quantity_kg} KG
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Total Escrow</div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#34d399' }}>
                          ₹{(off.proposed_price_per_kg * off.quantity_kg).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {off.negotiation_history && off.negotiation_history.length > 0 && (
                      <div style={{ marginTop: '12px' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <History size={12} /> {t.buyer.negotiationHistory || 'Negotiation History'}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', background: 'rgba(0,0,0,0.2)', padding: '8px 10px', borderRadius: '6px', fontSize: '0.78rem' }}>
                          {off.negotiation_history.map((item, idx) => (
                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                              <span style={{ color: item.sender === 'farmer' ? '#fbbf24' : '#60a5fa', fontWeight: 600 }}>
                                {item.sender === 'farmer' ? '👨‍🌾 Farmer Counter' : '🏭 Buyer Offer'}: ₹{item.price}/KG
                                {item.note && <span style={{ color: '#cbd5e1', fontWeight: 400, marginLeft: '6px' }}>— {item.note}</span>}
                              </span>
                              <span style={{ color: '#64748b', fontSize: '0.7rem' }}>{item.timestamp || ''}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {off.status !== 'ACCEPTED' && (
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                      {isFarmerCounter && (
                        <button 
                          className="btn-primary" 
                          style={{ padding: '7px 14px', fontSize: '0.82rem', flex: 1 }}
                          onClick={() => handleAcceptOffer(off.id)}
                        >
                          <CheckCircle size={14} /> {t.buyer.acceptCounter || `Accept Counter (₹${off.proposed_price_per_kg}/KG)`}
                        </button>
                      )}
                      <button 
                        className="btn-secondary" 
                        style={{ padding: '7px 14px', fontSize: '0.82rem', flex: isFarmerCounter ? 1 : 'unset', width: isFarmerCounter ? 'auto' : '100%' }}
                        onClick={() => {
                          setActiveNegotiateOffer(off);
                          setCounterPrice(off.proposed_price_per_kg);
                          setCounterNote('');
                        }}
                      >
                        <MessageSquare size={14} /> {isFarmerCounter ? (t.buyer.counterOffer || 'Counter Again') : 'Modify / Re-counter Offer'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Orders, Live Transport Tracking & Escrow Sign-off */}
      <div className="glass-panel" style={{ padding: '22px' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px' }}>
          🚚 Active Shipments & Escrow Delivery Clearance
        </h3>

        {orders.length === 0 ? (
          <div style={{ color: '#94a3b8', textAlign: 'center', padding: '20px' }}>
            No active orders at this time.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {orders.map((ord) => (
              <div key={ord.id} className="glass-card" style={{ padding: '18px', borderLeft: '4px solid #10b981' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                      Order #{ord.id}: {ord.quantity_kg} KG {ord.crop_name}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '4px' }}>
                      Farmer: <strong>{ord.farmer_name}</strong> • Transporter: <strong>{ord.transporter_name}</strong>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#34d399', fontWeight: 700, marginTop: '4px' }}>
                      Escrow Amount: ₹{ord.total_order_amount.toLocaleString()} (Status: {ord.escrow_status})
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span className="badge-blue">
                      Status: {ord.order_status}
                    </span>
                    {ord.order_status !== 'DELIVERED' && (
                      <button 
                        className="btn-accent" 
                        style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                        onClick={() => setVerifyingOrder(ord)}
                      >
                        <CheckCircle size={14} /> {t.buyer.verifyDelivery}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL 1: Post Requirement Form */}
      {showPostModal && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '16px' }}>
              🏭 Post Sourcing Requirement
            </h3>

            <form onSubmit={handlePostSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px', display: 'block' }}>Crop Name</label>
                <select 
                  className="form-input"
                  value={postCrop}
                  onChange={(e) => setPostCrop(e.target.value)}
                >
                  <option value="Tomato">Tomato</option>
                  <option value="Onion">Onion</option>
                  <option value="Potato">Potato</option>
                  <option value="Wheat">Wheat</option>
                  <option value="Soybean">Soybean</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px', display: 'block' }}>Required Volume (KG)</label>
                  <input 
                    type="number"
                    className="form-input"
                    value={postQty}
                    onChange={(e) => setPostQty(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px', display: 'block' }}>Max Budget (₹/KG)</label>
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
                <label style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px', display: 'block' }}>Required Grade</label>
                <select 
                  className="form-input"
                  value={postGrade}
                  onChange={(e) => setPostGrade(e.target.value)}
                >
                  <option value="Grade A">Grade A (Export / Retail Quality)</option>
                  <option value="Grade B">Grade B (Processing Quality)</option>
                  <option value="Grade C">Grade C (Standard)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px', display: 'block' }}>Delivery Location</label>
                <input 
                  type="text"
                  className="form-input"
                  value={postLocation}
                  onChange={(e) => setPostLocation(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowPostModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Publish Requirement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Send Offer Modal */}
      {selectedFarmerForOffer && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '12px' }}>
              🤝 Send Direct Offer to {selectedFarmerForOffer.farmer_name}
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8' }}>
              Crop: <strong>{selectedFarmerForOffer.crop_name} ({selectedFarmerForOffer.variety})</strong> • Location: {selectedFarmerForOffer.village}
            </p>

            <form onSubmit={handleSendOfferSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px', display: 'block' }}>Quantity (KG)</label>
                  <input 
                    type="number"
                    className="form-input"
                    value={offerQty}
                    onChange={(e) => setOfferQty(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px', display: 'block' }}>Offer Price (₹/KG)</label>
                  <input 
                    type="number"
                    className="form-input"
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ background: '#0d1625', padding: '12px', borderRadius: '10px', fontSize: '0.85rem', color: '#cbd5e1' }}>
                Total Escrow Commitment: <strong>₹{(Number(offerPrice) * Number(offerQty) || 0).toLocaleString()}</strong> + Transport ₹1,200
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" className="btn-secondary" onClick={() => setSelectedFarmerForOffer(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Dispatch Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Delivery Verification OTP */}
      {verifyingOrder && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '12px' }}>
              🛡️ Verify Delivery & Release Escrow
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8' }}>
              Confirm delivery of <strong>{verifyingOrder.quantity_kg} KG {verifyingOrder.crop_name}</strong> from farmer <strong>{verifyingOrder.farmer_name}</strong>.
            </p>

            <form onSubmit={handleVerifyDelivery} style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' }}>
              <div>
                <label style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px', display: 'block' }}>Enter Farmer/Transporter OTP</label>
                <input 
                  type="text"
                  className="form-input"
                  placeholder="Enter 4-digit OTP (Demo: 4829)"
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value)}
                  required
                />
              </div>

              <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '12px', borderRadius: '10px', fontSize: '0.82rem', color: '#34d399' }}>
                Releasing ₹{verifyingOrder.crop_total_amount.toLocaleString()} to Farmer + ₹{verifyingOrder.transport_fee} to Transporter.
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" className="btn-secondary" onClick={() => setVerifyingOrder(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Confirm & Release Funds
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
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '12px' }}>
              💬 Counter-Offer for {activeNegotiateOffer.farmer_name}
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8' }}>
              Farm Location: <strong>{activeNegotiateOffer.farmer_location}</strong> • Crop: <strong>{activeNegotiateOffer.crop_name} ({activeNegotiateOffer.quantity_kg} KG)</strong>
            </p>
            <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '10px 12px', borderRadius: '8px', fontSize: '0.85rem', color: '#f59e0b', marginTop: '10px' }}>
              Current Price on table: <strong>₹{activeNegotiateOffer.proposed_price_per_kg}/KG</strong>
            </div>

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

              <div>
                <label style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px', display: 'block' }}>Message / Note for Farmer (Optional)</label>
                <input 
                  type="text"
                  className="form-input"
                  value={counterNote}
                  onChange={(e) => setCounterNote(e.target.value)}
                  placeholder="e.g. Ready for prompt next-day dispatch"
                />
              </div>

              <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '12px', borderRadius: '10px', fontSize: '0.85rem', color: '#34d399' }}>
                Revised Total Escrow Payout: <strong>₹{(Number(counterPrice) * activeNegotiateOffer.quantity_kg || 0).toLocaleString()}</strong> + Transport ₹1,200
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
