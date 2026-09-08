import React, { useState, useEffect } from 'react';
import { 
  CloudSun, TrendingUp, Sparkles, Plus, CheckCircle, ShieldCheck, 
  Truck, ArrowRight, Camera, DollarSign, MapPin, MessageSquare, 
  Layers, Package, ChevronRight, Phone, Building2, Calendar, Lock,
  Warehouse as WarehouseIcon, FileText, Home, Sprout, Store, Users, CreditCard
} from 'lucide-react';
import { api } from '../services/api';
import MarketDirectory from './MarketDirectory';
import DashboardLayout from '../components/DashboardLayout';

export default function FarmerDashboard({ 
  user, 
  onRequireAuth = null, 
  language = 'en', 
  t,
  onLanguageChange,
  onLogout,
  onSwitchRole,
  onOpenVoice,
  onNavigateMarkets,
  onUpdateUser
}) {
  const [activeTab, setActiveTab] = useState('overview'); 
  // 'overview', 'crops', 'prices', 'markets', 'buyers', 'negotiations', 'orders', 'logistics', 'storage', 'payments'
  
  const [crops, setCrops] = useState([]);
  const [marketPrices, setMarketPrices] = useState([]);
  const [priceForecast, setPriceForecast] = useState(null);
  const [bestMarket, setBestMarket] = useState(null);
  const [matchedBuyers, setMatchedBuyers] = useState([]);
  const [offers, setOffers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [storageBookings, setStorageBookings] = useState([]);

  // Selected crop for discovery
  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [selectedLotQuantity, setSelectedLotQuantity] = useState(500);

  // Modals & form state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCropName, setNewCropName] = useState('Tomato');
  const [newCropQty, setNewCropQty] = useState(500);
  const [newCropPrice, setNewCropPrice] = useState(30);
  const [newCropVariety, setNewCropVariety] = useState('Vaibhav Red');
  const [qualityScanning, setQualityScanning] = useState(false);
  const [qualityResult, setQualityResult] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedImagePreview, setCapturedImagePreview] = useState(null);
  const videoRef = React.useRef(null);
  const fileInputRef = React.useRef(null);
  const mediaStreamRef = React.useRef(null);

  // Negotiation Modal
  const [activeNegotiateOffer, setActiveNegotiateOffer] = useState(null);
  const [counterPrice, setCounterPrice] = useState('');
  const [counterNote, setCounterNote] = useState('');

  // Storage Booking Modal
  const [showStorageModal, setShowStorageModal] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [storageCrop, setStorageCrop] = useState('Tomato');
  const [storageQty, setStorageQty] = useState(15);
  const [storageMonths, setStorageMonths] = useState(1);

  useEffect(() => {
    loadData();
  }, [selectedCrop, selectedLotQuantity]);

  // Clean up camera stream if modal closes
  useEffect(() => {
    if (!showAddModal && mediaStreamRef.current) {
      stopCameraStream();
    }
  }, [showAddModal]);

  const stopCameraStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setQualityResult(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false
        });
        mediaStreamRef.current = stream;
        setCameraActive(true);
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
          }
        }, 150);
      } else {
        alert("Camera access is not supported on this browser. Please upload an image file.");
      }
    } catch (err) {
      console.error("Camera access error:", err);
      alert("Camera permission was denied or unavailable. You can click 'Upload Photo' to select an image from your device.");
    }
  };

  const captureCameraPhoto = async () => {
    if (!videoRef.current) return;
    try {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      stopCameraStream();

      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.88));
      const previewUrl = URL.createObjectURL(blob);
      setCapturedImagePreview(previewUrl);

      const file = new File([blob], `${newCropName.toLowerCase()}_camera_capture.jpg`, { type: 'image/jpeg' });
      await processImageAnalysis(file);
    } catch (err) {
      console.error("Error capturing photo:", err);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCameraStream();
    const previewUrl = URL.createObjectURL(file);
    setCapturedImagePreview(previewUrl);
    await processImageAnalysis(file);
  };

  const processImageAnalysis = async (file) => {
    setQualityScanning(true);
    setQualityResult(null);
    try {
      const res = await api.analyzeCropQuality(file, newCropName);
      setQualityResult(res);
    } catch (err) {
      console.error("Quality scan failed:", err);
      alert("Quality analysis failed. Please try capturing or uploading again.");
    } finally {
      setQualityScanning(false);
    }
  };

  const loadData = async () => {
    const cropsData = await api.getCrops(user?.id || 1);
    setCrops(cropsData);

    const pricesData = await api.getMarketPrices(selectedCrop);
    setMarketPrices(pricesData);

    const forecastData = await api.getPriceForecast(selectedCrop, user?.district || 'Pune');
    setPriceForecast(forecastData);

    const bestMktData = await api.getBestMarket(selectedCrop, selectedLotQuantity, user?.district || 'Pune');
    setBestMarket(bestMktData);

    const buyersData = await api.getMatchedBuyers(1);
    setMatchedBuyers(buyersData);

    const offersData = await api.getFarmerOffers(user?.id || 1);
    setOffers(offersData);

    const ordersData = await api.getOrders(user?.id || 1, 'farmer');
    setOrders(ordersData);

    const whData = await api.getWarehouses();
    setWarehouses(whData);

    const bookingsData = await api.getUserStorageBookings(user?.id || 1);
    setStorageBookings(bookingsData);
  };

  const getMilestoneIndex = (status, escrowStatus) => {
    if (status === 'COMPLETED' || escrowStatus === 'RELEASED') return 4;
    if (status === 'DELIVERED') return 3;
    if (status === 'IN_TRANSIT' || status === 'PICKED_UP' || status === 'ARRIVED') return 2;
    if (status === 'TRANSPORT_ASSIGNED') return 1;
    return 0; // 'CREATED'
  };



  const handleAddCropSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      if (onRequireAuth) onRequireAuth("Sign in or register as a Farmer to list crops for sale.");
      setShowAddModal(false);
      return;
    }
    try {
      await api.addCrop({
        farmer_id: user?.id || 1,
        name: newCropName,
        variety: newCropVariety,
        quantity_kg: Number(newCropQty),
        expected_price_per_kg: Number(newCropPrice),
        location: user?.village_or_city || 'Baramati, Pune'
      });
      setShowAddModal(false);
      setQualityResult(null);
      loadData();
    } catch (err) {
      console.error("Add crop failed", err);
    }
  };

  const handleSendCounter = async (e) => {
    e.preventDefault();
    if (!user) {
      if (onRequireAuth) onRequireAuth("Sign in or register to negotiate offers.");
      setActiveNegotiateOffer(null);
      return;
    }
    if (!activeNegotiateOffer || !counterPrice) return;
    await api.counterOffer(
      activeNegotiateOffer.id, 
      user?.id || 1, 
      Number(counterPrice), 
      counterNote || 'Quality Grade A produce with guaranteed post-harvest grading.'
    );
    alert(t?.farmer?.counterSentAlert || "Counter-offer sent successfully!");
    setActiveNegotiateOffer(null);
    setCounterPrice('');
    setCounterNote('');
    loadData();
  };

  const handleAcceptOffer = async (offerId) => {
    if (!user) {
      if (onRequireAuth) onRequireAuth("Sign in or register to accept buyer purchase offers.");
      return;
    }
    await api.acceptOffer(offerId);
    alert(t?.farmer?.offerAcceptedAlert || "Offer accepted! Digital Order created with Escrow security.");
    loadData();
  };

  const handleBookStorage = async (e) => {
    e.preventDefault();
    if (!user) {
      if (onRequireAuth) onRequireAuth("Sign in or register to book cold storage space.");
      setShowStorageModal(false);
      return;
    }
    if (!selectedWarehouse) return;
    await api.bookStorage({
      user_id: user?.id || 1,
      warehouse_id: selectedWarehouse.id,
      crop_name: storageCrop,
      quantity_quintals: Number(storageQty),
      start_date: new Date().toISOString().split('T')[0],
      duration_months: Number(storageMonths)
    });
    alert(t?.storage?.bookingSuccess || "Storage reservation confirmed!");
    setShowStorageModal(false);
    loadData();
  };

  const tabs = [
    { key: 'overview', label: t?.farmer?.tabs?.overview ? t.farmer.tabs.overview.replace(/^[^\w\s]*\s*/, '') : 'Overview', icon: Home },
    { key: 'crops', label: t?.farmer?.tabs?.crops ? t.farmer.tabs.crops.replace(/^[^\w\s]*\s*/, '') : 'My Crops', icon: Sprout, badge: crops.length },
    { key: 'prices', label: t?.farmer?.tabs?.prices ? t.farmer.tabs.prices.replace(/^[^\w\s]*\s*/, '') : 'Market Prices', icon: TrendingUp },
    { key: 'markets', label: t?.farmer?.tabs?.markets ? t.farmer.tabs.markets.replace(/^[^\w\s]*\s*/, '') : 'Maharashtra Markets', icon: Store },
    { key: 'buyers', label: t?.farmer?.tabs?.buyers ? t.farmer.tabs.buyers.replace(/^[^\w\s]*\s*/, '') : 'Buyers', icon: Users, badge: matchedBuyers.length },
    { key: 'negotiations', label: t?.farmer?.tabs?.negotiations ? t.farmer.tabs.negotiations.replace(/^[^\w\s]*\s*/, '') : 'Negotiations', icon: MessageSquare, badge: offers.length },
    { key: 'orders', label: t?.farmer?.tabs?.orders ? t.farmer.tabs.orders.replace(/^[^\w\s]*\s*/, '') : 'Orders', icon: Package, badge: orders.length },
    { key: 'logistics', label: t?.farmer?.tabs?.logistics ? t.farmer.tabs.logistics.replace(/^[^\w\s]*\s*/, '') : 'Logistics', icon: Truck },
    { key: 'storage', label: t?.farmer?.tabs?.storage ? t.farmer.tabs.storage.replace(/^[^\w\s]*\s*/, '') : 'Storage', icon: WarehouseIcon, badge: storageBookings.length },
    { key: 'payments', label: t?.farmer?.tabs?.payments ? t.farmer.tabs.payments.replace(/^[^\w\s]*\s*/, '') : 'Payments', icon: CreditCard }
  ];

  return (
    <DashboardLayout
      user={user}
      role="farmer"
      tabs={tabs}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      language={language}
      onLanguageChange={onLanguageChange}
      onLogout={onLogout}
      onSwitchRole={onSwitchRole}
      onOpenVoice={onOpenVoice}
      onNavigateMarkets={onNavigateMarkets}
      onUpdateUser={onUpdateUser}
      t={t}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Top Header Card */}
        <div className="card" style={{ padding: '16px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', background: '#ffffff' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                {t?.farmer?.greeting || "Namaste"}, {user?.name || "Ramesh Patil"}
              </h1>
              <span className="badge badge-green" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.74rem' }}>
                <ShieldCheck size={14} /> {t?.farmer?.verifiedFarmer || "Verified Farmer"}
              </span>
            </div>
            <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: '4px' }}>
              📍 {user?.village_or_city || "Baramati"}, {user?.district || "Pune"} • Preferred: {language.toUpperCase()}
            </div>
          </div>

          <button 
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary"
            style={{ padding: '9px 16px', fontSize: '0.86rem', borderRadius: '8px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Plus size={16} />
            <span>{t?.farmer?.addCropBtn || "+ List Crop for Sale"}</span>
          </button>
        </div>

      {/* ========================================================================= */}
      {/* 1. TAB: OVERVIEW */}
      {/* ========================================================================= */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Selling Recommendation Banner */}
          {priceForecast && (
            <div className="card" style={{ padding: '20px 24px', borderLeft: '5px solid #16a34a', background: '#f0fdf4' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                <CheckCircle size={22} color="#16a34a" />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#15803d', margin: 0 }}>
                  {t?.farmer?.marketAlertTitle || "Selling Recommendation: WAIT 2-3 DAYS"}
                </h3>
              </div>
              <p style={{ color: '#166534', fontSize: '0.9rem', lineHeight: 1.5, margin: '6px 0 16px' }}>
                {t?.farmer?.marketAlertDesc || priceForecast.recommendation_reason}
              </p>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ background: '#ffffff', padding: '8px 14px', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                  <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Current Modal Rate</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>₹{priceForecast.current_modal_price}/kg</div>
                </div>
                <div style={{ background: '#ffffff', padding: '8px 14px', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                  <div style={{ fontSize: '0.74rem', color: '#15803d' }}>Tomorrow's Expected Rate</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#15803d' }}>₹{priceForecast.forecast_1_day.min}–₹{priceForecast.forecast_1_day.max}</div>
                </div>
                <div style={{ background: '#ffffff', padding: '8px 14px', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                  <div style={{ fontSize: '0.74rem', color: '#b45309' }}>In 3 Days Projected</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#b45309' }}>₹{priceForecast.forecast_3_days.min}–₹{priceForecast.forecast_3_days.max}</div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Metrics Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <div className="card" style={{ padding: '18px' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>Active Crops Listed</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>{crops.length} Lots</div>
              <div style={{ fontSize: '0.78rem', color: '#16a34a' }}>Ready for verified buyers</div>
            </div>
            <div className="card" style={{ padding: '18px' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>Pending Negotiations</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>{offers.length} Offers</div>
              <div style={{ fontSize: '0.78rem', color: '#2563eb' }}>Review counter-offers</div>
            </div>
            <div className="card" style={{ padding: '18px' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>Active Trade Orders</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>{orders.length} Orders</div>
              <div style={{ fontSize: '0.78rem', color: '#16a34a' }}>Escrow secured</div>
            </div>
            <div className="card" style={{ padding: '18px' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>Reserved Storage</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>{storageBookings.length} Hubs</div>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Cold & dry warehousing</div>
            </div>
          </div>

          {/* Active Orders Quick Preview */}
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                Active Order Delivery Tracking
              </h3>
              <button onClick={() => setActiveTab('orders')} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.78rem' }}>
                View All Orders →
              </button>
            </div>
            {orders.slice(0, 1).map(ord => (
              <div key={ord.id} style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0f172a' }}>
                    Order #{ord.id} • {ord.crop_name} ({ord.quantity_kg} kg)
                  </span>
                  <span className="badge badge-green">Escrow {ord.escrow_status}</span>
                </div>
                <div style={{ fontSize: '0.84rem', color: '#475569', marginBottom: '12px' }}>
                  Buyer: {ord.buyer_name || "ABC Foods"} • Transporter: {ord.transporter_name || "Shinde Roadlines"} • OTP: <strong style={{ color: '#0f172a', letterSpacing: '1px' }}>{ord.delivery_otp}</strong>
                </div>
                {/* 5-step milestone bar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {['Deal Created', 'Transporter Assigned', 'In Transit', 'Arrived', 'Delivered & Released'].map((st, sIdx) => {
                    const activeIdx = getMilestoneIndex(ord.order_status, ord.escrow_status);
                    const isDone = sIdx <= activeIdx;
                    return (
                      <div key={sIdx} style={{ flex: 1, textAlign: 'center' }}>
                        <div style={{ height: '6px', borderRadius: '3px', background: isDone ? '#16a34a' : '#cbd5e1', marginBottom: '6px' }}></div>
                        <span style={{ fontSize: '0.7rem', fontWeight: isDone ? 700 : 500, color: isDone ? '#15803d' : '#94a3b8' }}>
                          {st}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. TAB: MY CROPS (Listings & Quality Assessment) */}
      {/* ========================================================================= */}
      {activeTab === 'crops' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                {t?.farmer?.myCropsTitle || "My Registered Crop Lots"}
              </h2>
              <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                List lots with certified quality grading to connect directly with institutional buyers.
              </div>
            </div>
            <button onClick={() => setShowAddModal(true)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.86rem' }}>
              <Plus size={15} /> <span>List Crop Lot</span>
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
            {crops.map((c) => (
              <div key={c.id} className="card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>{c.name}</h3>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Variety: {c.variety || "Standard"}</div>
                    </div>
                    <span className="badge badge-green">{c.quality_grade || "Grade A"}</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', margin: '14px 0', background: '#f8fafc', padding: '10px 12px', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Quantity</div>
                      <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>{c.quantity_kg} kg</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Target Price</div>
                      <div style={{ fontSize: '1rem', fontWeight: 800, color: '#16a34a' }}>₹{c.expected_price_per_kg}/kg</div>
                    </div>
                  </div>

                  <div style={{ fontSize: '0.78rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={13} color="#16a34a" /> {c.location || "Farm, Pune"}
                  </div>
                </div>

                <div style={{ marginTop: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="badge badge-blue" style={{ fontSize: '0.7rem' }}>{c.status}</span>
                    <button 
                      onClick={async (e) => {
                        e.stopPropagation();
                        if (window.confirm(`Delete listing for ${c.name} (${c.quantity_kg} kg)?`)) {
                          await api.deleteCrop(c.id);
                          loadData();
                        }
                      }}
                      style={{ background: 'none', border: 'none', color: '#dc2626', fontSize: '0.72rem', cursor: 'pointer', padding: '2px 6px' }}
                      title="Remove Listing"
                    >
                      Delete
                    </button>
                  </div>
                  <button 
                    onClick={() => {
                      setSelectedCrop(c.name);
                      setSelectedLotQuantity(c.quantity_kg);
                      setActiveTab('buyers');
                    }}
                    className="btn btn-secondary" 
                    style={{ padding: '6px 12px', fontSize: '0.78rem', color: '#16a34a', borderColor: '#bbf7d0' }}
                  >
                    <span>Match Buyers →</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. TAB: MARKET PRICES & FORECAST */}
      {/* ========================================================================= */}
      {activeTab === 'prices' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Crop Selector Bar */}
          <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0f172a' }}>Select Commodity:</span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {['Tomato', 'Onion', 'Potato', 'Wheat', 'Soybean', 'Cotton'].map(crp => (
                  <button
                    key={crp}
                    onClick={() => setSelectedCrop(crp)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '8px',
                      border: selectedCrop === crp ? '2px solid #16a34a' : '1px solid #cbd5e1',
                      background: selectedCrop === crp ? '#dcfce7' : '#ffffff',
                      color: selectedCrop === crp ? '#15803d' : '#475569',
                      fontWeight: selectedCrop === crp ? 700 : 500,
                      fontSize: '0.84rem',
                      cursor: 'pointer'
                    }}
                  >
                    {crp}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={() => setActiveTab('markets')}
              className="btn btn-secondary"
              style={{ padding: '8px 14px', fontSize: '0.82rem', color: '#16a34a', borderColor: '#bbf7d0' }}
            >
              <span>Explore Maharashtra Market Directory →</span>
            </button>
          </div>

          {/* Best Market Net Profit Optimizer */}
          {bestMarket && (
            <div className="card" style={{ padding: '22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 4px', color: '#0f172a' }}>
                    {t?.farmer?.bestMarketTitle || "Best Market & Net Profit Optimizer"}
                  </h3>
                  <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                    Calculates net revenue for <strong>{selectedLotQuantity} kg {selectedCrop}</strong> after deducting dynamic transport haulage.
                  </div>
                </div>

                <div style={{ background: '#dcfce7', padding: '8px 16px', borderRadius: '10px', border: '1px solid #bbf7d0', textAlign: 'right' }}>
                  <div style={{ fontSize: '0.72rem', color: '#166534', fontWeight: 700, textTransform: 'uppercase' }}>Recommended Market</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#15803d' }}>{bestMarket.best_market_name}</div>
                  <div style={{ fontSize: '0.74rem', color: '#166534' }}>+₹{bestMarket.extra_profit} extra net income</div>
                </div>
              </div>

              {/* Mandi Comparison Table */}
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left', color: '#64748b' }}>
                      <th style={{ padding: '10px 12px' }}>Market Yard</th>
                      <th style={{ padding: '10px 12px' }}>Modal Rate</th>
                      <th style={{ padding: '10px 12px' }}>Distance</th>
                      <th style={{ padding: '10px 12px' }}>Transport Cost</th>
                      <th style={{ padding: '10px 12px' }}>Gross Revenue</th>
                      <th style={{ padding: '10px 12px' }}>Net Realization</th>
                      <th style={{ padding: '10px 12px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bestMarket.comparison_table?.map((row, rIdx) => (
                      <tr key={rIdx} style={{ borderBottom: '1px solid #f1f5f9', background: row.is_best ? '#f0fdf4' : 'transparent' }}>
                        <td style={{ padding: '12px', fontWeight: 700, color: '#0f172a' }}>{row.mandi_name}</td>
                        <td style={{ padding: '12px', fontWeight: 700, color: '#16a34a' }}>₹{row.modal_price}/kg</td>
                        <td style={{ padding: '12px', color: '#64748b' }}>{row.distance_km} km</td>
                        <td style={{ padding: '12px', color: '#dc2626' }}>-₹{row.transport_cost}</td>
                        <td style={{ padding: '12px', color: '#0f172a' }}>₹{row.gross_revenue}</td>
                        <td style={{ padding: '12px', fontWeight: 800, color: row.is_best ? '#15803d' : '#0f172a', fontSize: '0.92rem' }}>
                          ₹{row.net_income}
                        </td>
                        <td style={{ padding: '12px' }}>
                          {row.is_best ? (
                            <span className="badge badge-green" style={{ fontSize: '0.7rem' }}>Best Profit</span>
                          ) : (
                            <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Alternative</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. TAB: MAHARASHTRA MARKET DIRECTORY */}
      {/* ========================================================================= */}
      {activeTab === 'markets' && (
        <MarketDirectory 
          language={language} 
          t={t} 
          onSelectMarketForDeal={(mktId) => console.log("Selected market for deal", mktId)} 
        />
      )}

      {/* ========================================================================= */}
      {/* 5. TAB: BUYERS & SMART MATCHING */}
      {/* ========================================================================= */}
      {activeTab === 'buyers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              {t?.farmer?.matchedBuyersTitle || "Smart Matched Verified Buyers"}
            </h2>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
              Verified retail and institutional buyers actively procuring ready harvests in Maharashtra.
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
            {matchedBuyers.map((b, idx) => (
              <div key={idx} className="card" style={{ padding: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 2px', color: '#0f172a' }}>
                      {b.buyer_name}
                    </h3>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>📍 {b.buyer_location}</div>
                  </div>
                  <span className="badge badge-green" style={{ fontSize: '0.7rem' }}>
                    {b.match_score}% Match
                  </span>
                </div>

                <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', margin: '12px 0', fontSize: '0.82rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ color: '#64748b' }}>Demand:</span>
                    <strong style={{ color: '#0f172a' }}>{b.quantity_needed_kg} kg {b.crop_name}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>Offering Rate:</span>
                    <strong style={{ color: '#16a34a' }}>Up to ₹{b.max_offered_price}/kg</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
                  <button 
                    onClick={() => {
                      setActiveNegotiateOffer({
                        id: b.requirement_id,
                        crop_name: b.crop_name,
                        buyer_name: b.buyer_name,
                        proposed_price_per_kg: b.max_offered_price,
                        quantity_kg: 500
                      });
                    }}
                    className="btn btn-primary" 
                    style={{ flex: 1, padding: '8px 12px', fontSize: '0.82rem', justifyContent: 'center' }}
                  >
                    <span>Send Offer / Counter</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. TAB: NEGOTIATIONS & OFFERS */}
      {/* ========================================================================= */}
      {activeTab === 'negotiations' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              Active Deal Negotiations & Offers
            </h2>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
              Review transparent offers, send counter-proposals, and lock confirmed orders.
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {offers.map(off => (
              <div key={off.id} className="card" style={{ padding: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                        {off.crop_name} • {off.quantity_kg} kg
                      </span>
                      <span className={`badge ${off.status === 'ACCEPTED' ? 'badge-green' : 'badge-amber'}`}>
                        {off.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '3px' }}>
                      Buyer: <strong>{off.buyer_name || "ABC Foods"}</strong> • Proposed Rate: <strong style={{ color: '#16a34a' }}>₹{off.proposed_price_per_kg}/kg</strong> • Total: ₹{off.total_amount}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {off.status !== 'ACCEPTED' && (
                      <>
                        <button 
                          onClick={() => handleAcceptOffer(off.id)}
                          className="btn btn-primary" 
                          style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                        >
                          {t?.farmer?.acceptOffer || "Accept Deal"}
                        </button>
                        <button 
                          onClick={() => {
                            setActiveNegotiateOffer(off);
                            setCounterPrice(off.proposed_price_per_kg + 2);
                          }}
                          className="btn btn-secondary" 
                          style={{ padding: '8px 14px', fontSize: '0.82rem', color: '#16a34a', borderColor: '#bbf7d0' }}
                        >
                          {t?.farmer?.negotiate || "Counter-Offer"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. TAB: ORDERS */}
      {/* ========================================================================= */}
      {activeTab === 'orders' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              {t?.farmer?.ordersTitle || "Active Orders & Delivery Milestones"}
            </h2>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
              10-step milestone tracking from deal creation to payment settlement.
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {orders.map(ord => (
              <div key={ord.id} className="card" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                  <div>
                    <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                      Order #{ord.id} • {ord.crop_name}
                    </span>
                    <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                      Buyer: {ord.buyer_name || "ABC Foods"} • Quantity: {ord.quantity_kg} kg @ ₹{ord.crop_price_per_kg}/kg
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#16a34a' }}>₹{ord.total_order_amount}</div>
                    <span className="badge badge-green">Escrow {ord.escrow_status}</span>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '8px', marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                  <span>Delivery OTP: <strong style={{ color: '#0f172a', letterSpacing: '1px' }}>{ord.delivery_otp}</strong></span>
                  <span style={{ color: '#64748b' }}>Transporter: {ord.transporter_name || "Sanjay Shinde (Shinde Roadlines)"}</span>
                </div>

                {/* Milestones */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {['Deal Created', 'Transporter Assigned', 'In Transit', 'Arrived', 'Delivered & Released'].map((st, sIdx) => {
                    const activeIdx = getMilestoneIndex(ord.order_status, ord.escrow_status);
                    const isDone = sIdx <= activeIdx;
                    return (
                      <div key={sIdx} style={{ flex: 1, textAlign: 'center' }}>
                        <div style={{ height: '6px', borderRadius: '3px', background: isDone ? '#16a34a' : '#cbd5e1', marginBottom: '6px' }}></div>
                        <span style={{ fontSize: '0.72rem', fontWeight: isDone ? 700 : 500, color: isDone ? '#15803d' : '#94a3b8' }}>
                          {st}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. TAB: LOGISTICS */}
      {/* ========================================================================= */}
      {activeTab === 'logistics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              Rural Logistics & Transport Linkage
            </h2>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
              Connect with verified commercial haulers across Pune, Satara, and Nashik clusters.
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
            <div className="card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 2px', color: '#0f172a' }}>Shinde Roadlines (Sanjay Shinde)</h3>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>📍 Hadapsar, Pune • Vehicle: MH-12-AB-5678</div>
                </div>
                <span className="badge badge-green">Verified Carrier</span>
              </div>
              <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', margin: '12px 0', fontSize: '0.82rem' }}>
                <div>Capacity: <strong>1.5 Ton Mini Truck</strong></div>
                <div>Coverage: <strong>Pune, Navi Mumbai, Nashik</strong></div>
                <div>Standard Fare: <strong>₹350 base + ₹16.5/km</strong></div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn btn-secondary" style={{ flex: 1, padding: '8px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                  <Phone size={14} /> <span>Call Driver</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 9. TAB: STORAGE & WAREHOUSING */}
      {/* ========================================================================= */}
      {activeTab === 'storage' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                {t?.storage?.title || "Cold Storage & Warehouse Directory"}
              </h2>
              <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                {t?.storage?.subtitle || "Reserve climate-controlled storage and warehouse space across Maharashtra."}
              </div>
            </div>
          </div>

          {/* Active Reservations */}
          {storageBookings.length > 0 && (
            <div className="card" style={{ padding: '18px', background: '#f0fdf4', borderLeft: '4px solid #16a34a' }}>
              <div style={{ fontWeight: 800, fontSize: '0.94rem', color: '#166534', marginBottom: '8px' }}>
                {t?.storage?.myBookingsTitle || "My Active Storage Reservations"}
              </div>
              {storageBookings.map((sb, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem', color: '#14532d' }}>
                  <span>{sb.crop_name} ({sb.quantity_quintals} Quintals) at <strong>{sb.warehouse_name}</strong></span>
                  <span className="badge badge-green">Confirmed</span>
                </div>
              ))}
            </div>
          )}

          {/* Available Warehouses */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
            {warehouses.map(w => (
              <div key={w.id} className="card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div>
                      <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 2px', color: '#0f172a' }}>{w.name}</h3>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>📍 {w.taluka}, {w.district}</div>
                    </div>
                    <span className="badge badge-blue">{w.warehouse_type === 'COLD_STORAGE' ? 'Cold Storage' : 'Dry Warehouse'}</span>
                  </div>

                  <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', margin: '12px 0', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748b' }}>Available Space:</span>
                      <strong>{w.available_mt} / {w.capacity_mt} MT</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748b' }}>Temp Range:</span>
                      <strong>{w.temperature_range}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748b' }}>Tariff:</span>
                      <strong style={{ color: '#16a34a' }}>₹{w.rate_per_quintal_per_month}/Qtl/month</strong>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    setSelectedWarehouse(w);
                    setShowStorageModal(true);
                  }}
                  className="btn btn-primary" 
                  style={{ width: '100%', padding: '8px 12px', fontSize: '0.82rem', justifyContent: 'center' }}
                >
                  <span>{t?.storage?.bookBtn || "Book Storage Space"}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 10. TAB: PAYMENTS & SETTLEMENT */}
      {/* ========================================================================= */}
      {activeTab === 'payments' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              Guaranteed Escrow Payments & Receipts
            </h2>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
              All trades are protected with 100% upfront escrow deposit released instantly upon OTP verification.
            </div>
          </div>

          <div className="card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '12px', color: '#0f172a' }}>
              Settlement Statements & Invoices
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {orders.map(ord => (
                <div key={ord.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.84rem' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>Order #{ord.id} — {ord.crop_name}</div>
                    <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Buyer: {ord.buyer_name || "ABC Foods"} • Disbursed to Bank HDFC***6789</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, color: '#16a34a', fontSize: '1rem' }}>₹{ord.total_order_amount}</div>
                    <span className="badge badge-green" style={{ fontSize: '0.68rem' }}>Escrow {ord.escrow_status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD CROP (with Digital Quality Assessment) */}
      {/* ========================================================================= */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in" style={{ maxWidth: '480px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '14px', color: '#0f172a' }}>
              Register Crop Lot for Sale
            </h3>

            <form onSubmit={handleAddCropSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label className="form-label">Crop Name</label>
                <select className="form-input" value={newCropName} onChange={(e) => setNewCropName(e.target.value)}>
                  <option value="Tomato">Tomato</option>
                  <option value="Onion">Onion</option>
                  <option value="Potato">Potato</option>
                  <option value="Wheat">Wheat</option>
                  <option value="Soybean">Soybean</option>
                  <option value="Cotton">Cotton</option>
                </select>
              </div>

              <div>
                <label className="form-label">Variety</label>
                <input className="form-input" value={newCropVariety} onChange={(e) => setNewCropVariety(e.target.value)} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label className="form-label">Quantity (kg)</label>
                  <input type="number" className="form-input" value={newCropQty} onChange={(e) => setNewCropQty(e.target.value)} required />
                </div>
                <div>
                  <label className="form-label">Target Price (₹/kg)</label>
                  <input type="number" className="form-input" value={newCropPrice} onChange={(e) => setNewCropPrice(e.target.value)} required />
                </div>
              </div>

              {/* Digital Quality Assessment with Live Camera Viewfinder & File Upload */}
              <div style={{ border: '1px dashed #86efac', padding: '16px', borderRadius: '10px', background: '#f0fdf4' }}>
                <div style={{ fontWeight: 800, fontSize: '0.88rem', color: '#166534', marginBottom: '4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>📸 AI Optical Crop Assessment</span>
                  <span className="badge badge-green" style={{ fontSize: '0.68rem' }}>Live CV Model</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '12px' }}>
                  Capture a photo of your {newCropName} using your camera or upload an image to analyze real ripeness and defects.
                </div>

                {/* Hidden File Input for Direct Gallery / Storage Upload */}
                <input 
                  type="file" 
                  ref={fileInputRef}
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />

                {/* Live Camera Viewfinder Stream */}
                {cameraActive && (
                  <div style={{ marginBottom: '12px', textAlign: 'center' }}>
                    <div style={{ position: 'relative', width: '100%', maxWidth: '320px', margin: '0 auto', borderRadius: '8px', overflow: 'hidden', background: '#000', border: '2px solid #16a34a' }}>
                      <video 
                        ref={videoRef} 
                        playsInline 
                        muted 
                        style={{ width: '100%', height: '220px', objectFit: 'cover' }}
                      />
                      <div style={{ position: 'absolute', bottom: '8px', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: '8px' }}>
                        <button 
                          type="button" 
                          onClick={captureCameraPhoto}
                          className="btn btn-primary"
                          style={{ padding: '6px 16px', fontSize: '0.82rem', boxShadow: '0 2px 6px rgba(0,0,0,0.4)' }}
                        >
                          ● Take Snapshot
                        </button>
                        <button 
                          type="button" 
                          onClick={stopCameraStream}
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.82rem', background: 'rgba(255,255,255,0.9)' }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Captured or Uploaded Photo Preview */}
                {!cameraActive && capturedImagePreview && (
                  <div style={{ marginBottom: '12px', textAlign: 'center' }}>
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      <img 
                        src={capturedImagePreview} 
                        alt="Crop Analysis" 
                        style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px', border: '2px solid #16a34a' }} 
                      />
                      <span style={{ position: 'absolute', bottom: '4px', right: '4px', background: '#16a34a', color: '#fff', fontSize: '0.65rem', padding: '1px 5px', borderRadius: '4px', fontWeight: 700 }}>
                        Scanned
                      </span>
                    </div>
                  </div>
                )}

                {/* Camera & File Upload Action Buttons */}
                {!cameraActive && (
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button 
                      type="button" 
                      onClick={startCamera}
                      className="btn btn-secondary"
                      disabled={qualityScanning}
                      style={{ padding: '7px 14px', fontSize: '0.82rem', color: '#15803d', borderColor: '#86efac', background: '#ffffff', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Camera size={15} color="#16a34a" />
                      <span>{capturedImagePreview ? "Retake Camera Photo" : "Open Camera"}</span>
                    </button>
                    <button 
                      type="button" 
                      onClick={() => fileInputRef.current?.click()}
                      className="btn btn-secondary"
                      disabled={qualityScanning}
                      style={{ padding: '7px 14px', fontSize: '0.82rem', color: '#1e293b', borderColor: '#cbd5e1', background: '#ffffff', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <span>📁 Upload Photo</span>
                    </button>
                  </div>
                )}

                {/* Analysis Loading State */}
                {qualityScanning && (
                  <div style={{ marginTop: '10px', fontSize: '0.8rem', color: '#15803d', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <span className="spinner" style={{ width: '14px', height: '14px', border: '2px solid #16a34a', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }}></span>
                    <span>Analyzing pixels, surface RGB distribution & ripeness...</span>
                  </div>
                )}

                {/* Real Analysis Results from Computer Vision */}
                {qualityResult && (
                  <div style={{ marginTop: '12px', textAlign: 'left', background: '#ffffff', padding: '12px', borderRadius: '8px', border: '1px solid #bbf7d0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, color: '#15803d', fontSize: '0.88rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px', marginBottom: '6px' }}>
                      <span>Certified Grade:</span>
                      <span className="badge badge-green">{qualityResult.estimated_grade} ({qualityResult.confidence_pct}% Conf.)</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '0.76rem', color: '#475569' }}>
                      <div><strong>Ripeness:</strong> {qualityResult.attributes?.color_uniformity}</div>
                      <div><strong>Defects:</strong> {qualityResult.attributes?.surface_defects}</div>
                      <div style={{ gridColumn: 'span 2' }}><strong>Quality Standard:</strong> {qualityResult.attributes?.firmness}</div>
                      {qualityResult.pixel_telemetry && (
                        <div style={{ gridColumn: 'span 2', fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px' }}>
                          Sensor RGB: [{qualityResult.pixel_telemetry.r_mean}, {qualityResult.pixel_telemetry.g_mean}, {qualityResult.pixel_telemetry.b_mean}] • Resolution: {qualityResult.pixel_telemetry.resolution}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Publish Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: COUNTER-OFFER NEGOTIATION */}
      {/* ========================================================================= */}
      {activeNegotiateOffer && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in" style={{ maxWidth: '440px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '12px', color: '#0f172a' }}>
              {t?.farmer?.counterModalTitle || "Negotiate / Send Counter-Offer"}
            </h3>

            <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', marginBottom: '14px', fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ color: '#64748b' }}>Buyer:</span>
                <strong>{activeNegotiateOffer.buyer_name || "ABC Foods"}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ color: '#64748b' }}>Current Offer:</span>
                <strong style={{ color: '#16a34a' }}>₹{activeNegotiateOffer.proposed_price_per_kg}/kg</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Quantity:</span>
                <strong>{activeNegotiateOffer.quantity_kg} kg</strong>
              </div>
            </div>

            <form onSubmit={handleSendCounter} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label className="form-label">{t?.farmer?.enterCounterPrice || "Your Counter Price (₹/kg)"}</label>
                <input 
                  type="number" 
                  step="0.5" 
                  className="form-input" 
                  value={counterPrice} 
                  onChange={(e) => setCounterPrice(e.target.value)} 
                  required 
                />
              </div>

              <div>
                <label className="form-label">Note for Buyer (Optional)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={counterNote} 
                  onChange={(e) => setCounterNote(e.target.value)} 
                  placeholder="e.g. Premium Grade A lot ready for dispatch." 
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setActiveNegotiateOffer(null)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {t?.farmer?.sendCounterBtn || "Send Counter-Offer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: STORAGE RESERVATION */}
      {/* ========================================================================= */}
      {showStorageModal && selectedWarehouse && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in" style={{ maxWidth: '440px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '12px', color: '#0f172a' }}>
              {t?.storage?.bookingModalTitle || "Reserve Storage Space"}
            </h3>

            <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', marginBottom: '14px', fontSize: '0.84rem' }}>
              <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>{selectedWarehouse.name}</div>
              <div style={{ color: '#64748b' }}>Tariff: ₹{selectedWarehouse.rate_per_quintal_per_month}/Quintal/month</div>
            </div>

            <form onSubmit={handleBookStorage} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label className="form-label">{t?.storage?.selectCropPrompt || "Crop to Store"}</label>
                <select className="form-input" value={storageCrop} onChange={(e) => setStorageCrop(e.target.value)}>
                  <option value="Tomato">Tomato</option>
                  <option value="Onion">Onion</option>
                  <option value="Potato">Potato</option>
                  <option value="Wheat">Wheat</option>
                  <option value="Soybean">Soybean</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label className="form-label">{t?.storage?.quantityPrompt || "Quantity (Quintals)"}</label>
                  <input type="number" className="form-input" value={storageQty} onChange={(e) => setStorageQty(e.target.value)} required />
                </div>
                <div>
                  <label className="form-label">{t?.storage?.durationPrompt || "Duration (Months)"}</label>
                  <input type="number" min="1" max="12" className="form-input" value={storageMonths} onChange={(e) => setStorageMonths(e.target.value)} required />
                </div>
              </div>

              <div style={{ background: '#ecfdf5', padding: '10px 12px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.88rem' }}>
                <span style={{ color: '#065f46', fontWeight: 600 }}>Estimated Total Rent:</span>
                <strong style={{ color: '#15803d', fontSize: '1.05rem' }}>
                  ₹{Number(storageQty) * selectedWarehouse.rate_per_quintal_per_month * Number(storageMonths)}
                </strong>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowStorageModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {t?.storage?.confirmBookingBtn || "Confirm Reservation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </DashboardLayout>
  );
}
