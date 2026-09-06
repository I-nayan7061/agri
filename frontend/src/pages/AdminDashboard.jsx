import React, { useState, useEffect } from 'react';
import { 
  Users, ShieldAlert, BarChart3, CheckCircle, XCircle, 
  Activity, DollarSign, Database, AlertTriangle, ShieldCheck,
  Scale, FileText, UserCheck, RefreshCw
} from 'lucide-react';
import { api } from '../services/api';
import { translations } from '../translations';

export default function AdminDashboard({ user, onRequireAuth = null, language = 'en', t: propT }) {
  const [metrics, setMetrics] = useState(null);
  const [kycPending, setKycPending] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [loadingAction, setLoadingAction] = useState(false);
  
  // Mandi Price Adjustment Form
  const [mandiName, setMandiName] = useState('Pune APMC');
  const [cropName, setCropName] = useState('Tomato');
  const [minPrice, setMinPrice] = useState(25);
  const [maxPrice, setMaxPrice] = useState(30);
  const [modalPrice, setModalPrice] = useState(28);

  const t = propT || translations[language] || translations.en;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const m = await api.getAdminMetrics();
      setMetrics(m);

      const kyc = await api.getPendingKyc();
      setKycPending(kyc || []);

      const disp = await api.getDisputes();
      setDisputes(disp || []);
    } catch (err) {
      console.error("Failed to load admin data:", err);
    }
  };

  const handleVerifyUser = async (userId) => {
    if (!user) {
      if (onRequireAuth) onRequireAuth("Administrator login required to verify KYC.");
      return;
    }
    setLoadingAction(true);
    try {
      await api.verifyKyc(userId);
      alert(t?.admin?.kycApprovedAlert || `User #${userId} KYC approved successfully!`);
      loadData();
    } catch {
      alert("Failed to verify user KYC.");
    } finally {
      setLoadingAction(false);
    }
  };

  const handleUpdatePrice = async (e) => {
    e.preventDefault();
    if (!user) {
      if (onRequireAuth) onRequireAuth("Administrator login required to modify mandi prices.");
      return;
    }
    setLoadingAction(true);
    try {
      await api.updateMandiPrice({
        mandi_name: mandiName,
        crop_name: cropName,
        min_price: Number(minPrice),
        max_price: Number(maxPrice),
        modal_price: Number(modalPrice)
      });
      alert(t?.admin?.rateUpdatedAlert || `Mandi benchmark rate for ${cropName} in ${mandiName} updated to ₹${modalPrice}/kg.`);
      loadData();
    } catch {
      alert("Failed to update mandi rate.");
    } finally {
      setLoadingAction(false);
    }
  };

  const handleResolveDispute = async (disputeId, resolution) => {
    setLoadingAction(true);
    try {
      await api.resolveDispute(
        disputeId, 
        resolution, 
        `Resolved by Admin: ${resolution === 'REFUND_BUYER' ? 'Escrow 100% refunded to buyer' : 'Escrow payout released to farmer'}`
      );
      alert(`Dispute #${disputeId} resolved with action: ${resolution}. Escrow status updated.`);
      loadData();
    } catch {
      alert("Failed to resolve dispute.");
    } finally {
      setLoadingAction(false);
    }
  };

  return (
    <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Header & Overview */}
      <div className="card" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0 }}>
              {t?.admin?.title || "AgroMitraX Executive Control & Anomaly Center"}
            </h1>
            <span className="badge badge-green"><Activity size={14} /> {t?.admin?.systemHealth || "System Health: 99.9%"}</span>
          </div>
          <div style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '4px' }}>
            {language === 'mr' ? 'केंद्रीय व्यवस्थापन • थेट एपीएमसी बाजार भाव • सुरक्षित एस्क्रो आणि तक्रार निवारण' : (language === 'hi' ? 'केंद्रीय निगरानी • लाइव एपीएमसी मंडी दरें • सुरक्षित एस्क्रो एवं विवाद निवारण' : 'Central Oversight • Real-time APMC Mandi Feeds • Multi-Party Escrow Settlement & Dispute Resolution')}
          </div>
        </div>

        <button className="btn btn-secondary" onClick={loadData} disabled={loadingAction} style={{ gap: '6px' }}>
          <RefreshCw size={14} /> {language === 'mr' ? 'रिफ्रेश' : (language === 'hi' ? 'रिफ्रेश' : 'Refresh Data')}
        </button>
      </div>

      {/* 2. Platform KPI Metrics */}
      {metrics && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          <div className="card" style={{ padding: '20px', borderLeft: '4px solid #16a34a' }}>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{t?.admin?.farmersCount || "Registered Farmers"}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>{metrics.farmers_count.toLocaleString()}</div>
          </div>
          <div className="card" style={{ padding: '20px', borderLeft: '4px solid #2563eb' }}>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{t?.admin?.buyersCount || "Verified Buyers"}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#2563eb', marginTop: '4px' }}>{metrics.buyers_count.toLocaleString()}</div>
          </div>
          <div className="card" style={{ padding: '20px', borderLeft: '4px solid #d97706' }}>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{t?.admin?.transportersCount || "Logistics Partners"}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#d97706', marginTop: '4px' }}>{metrics.transporters_count.toLocaleString()}</div>
          </div>
          <div className="card" style={{ padding: '20px', borderLeft: '4px solid #9333ea' }}>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{t?.admin?.tradeVolume || "Total Platform Trade Volume"}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#9333ea', marginTop: '4px' }}>₹{metrics.total_trade_volume_inr.toLocaleString()}</div>
          </div>
        </div>
      )}

      {/* 3. Mandi Data Management & Anomaly Feeds */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px' }}>
        
        {/* Mandi Rate Management */}
        <div className="card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={18} color="#16a34a" />
            <span>{t?.admin?.mandiManagerTitle || "Mandi Price Management & Benchmark Rates"}</span>
          </h2>

          <form onSubmit={handleUpdatePrice} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label className="form-label">{t?.farmer?.mandiName || "Mandi Name"}</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={mandiName} 
                  onChange={(e) => setMandiName(e.target.value)} 
                  required
                />
              </div>
              <div>
                <label className="form-label">{t?.common?.selectCrop || "Crop Name"}</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={cropName} 
                  onChange={(e) => setCropName(e.target.value)} 
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
              <div>
                <label className="form-label">{language === 'mr' ? 'किमान दर (₹)' : (language === 'hi' ? 'न्यूनतम दर (₹)' : 'Min Rate (₹)')}</label>
                <input 
                  type="number" 
                  className="form-input" 
                  value={minPrice} 
                  onChange={(e) => setMinPrice(e.target.value)} 
                  required
                />
              </div>
              <div>
                <label className="form-label">{language === 'mr' ? 'कमाल दर (₹)' : (language === 'hi' ? 'अधिकतम दर (₹)' : 'Max Rate (₹)')}</label>
                <input 
                  type="number" 
                  className="form-input" 
                  value={maxPrice} 
                  onChange={(e) => setMaxPrice(e.target.value)} 
                  required
                />
              </div>
              <div>
                <label className="form-label">{language === 'mr' ? 'मॉडल दर (₹)' : (language === 'hi' ? 'मॉडल बेंचमार्क (₹)' : 'Modal Benchmark (₹)')}</label>
                <input 
                  type="number" 
                  className="form-input" 
                  value={modalPrice} 
                  onChange={(e) => setModalPrice(e.target.value)} 
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
              <button type="submit" className="btn btn-primary" disabled={loadingAction}>
                {t?.admin?.updateMandiRatesBtn || "Update Mandi Benchmark Rate"}
              </button>
            </div>
          </form>
        </div>

        {/* Anomaly & Escrow Security Center */}
        <div className="card" style={{ padding: '24px', borderLeft: '4px solid #16a34a' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={18} color="#16a34a" />
            <span>{language === 'mr' ? 'एस्क्रो सुरक्षा आणि विसंगती निरीक्षण' : (language === 'hi' ? 'एस्क्रो सुरक्षा एवं विसंगति निगरानी' : 'Escrow Integrity & Anomaly Surveillance')}</span>
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="card" style={{ padding: '16px', background: '#f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #bbf7d0' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#15803d' }}>
                  {language === 'mr' ? '✓ सर्व एस्क्रो खाती १००% सुरक्षित' : (language === 'hi' ? '✓ सभी एस्क्रो खाते 100% सुरक्षित' : '✓ All Escrow Vaults Secure')}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  {disputes.filter(d => d.status === 'OPEN').length} {language === 'mr' ? 'सक्रिय वाद नोंदवले गेले आहेत.' : 'open dispute cases currently under review.'}
                </div>
              </div>
              <span className="badge badge-green">100% Safe</span>
            </div>

            <div className="card" style={{ padding: '16px', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#2563eb' }}>
                  {language === 'mr' ? '✓ एपीएमसी दर विसंगती संरक्षक' : (language === 'hi' ? '✓ एपीएमसी मूल्य विसंगति फिल्टर' : '✓ APMC Price Anomaly Guard')}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  {language === 'mr' ? 'सर्व ४ बाजार समित्यांमध्ये लाइव्ह फिल्टरिंग सक्रिय.' : (language === 'hi' ? 'सभी 4 मंडियों में रीयल-टाइम फिल्टरिंग सक्रिय।' : 'Real-time outlier filtering active across all APMC mandis.')}
                </div>
              </div>
              <span className="badge badge-blue">ACTIVE</span>
            </div>

            <div className="card" style={{ padding: '16px', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#d97706' }}>
                  {language === 'mr' ? '✓ वाहन टेलिमेट्री थेट जोडणी' : (language === 'hi' ? '✓ वाहन टेलीमेट्री लाइव कनेक्टेड' : '✓ Fleet Telemetry Synchronized')}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  {language === 'mr' ? 'वाहतूक ट्रक (ऑर्डर #1024) जीपीएस लाइव्ह.' : (language === 'hi' ? 'परिवहन ट्रक (ऑर्डर #1024) जीपीएस लाइव।' : 'Active carrier trucks telemetry synchronized.')}
                </div>
              </div>
              <span className="badge badge-amber">SYNCED</span>
            </div>
          </div>
        </div>

      </div>

      {/* 4. KYC Pending Verification Pipeline */}
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <UserCheck size={18} color="#2563eb" />
            <span>{language === 'mr' ? 'प्रलंबित केवायसी पडताळणी पाइपलाइन' : (language === 'hi' ? 'लंबित केवाईसी सत्यापन पाइपलाइन' : 'Pending KYC Verification Pipeline')}</span>
          </h2>
          <span className="badge badge-amber">{kycPending.length} {language === 'mr' ? 'प्रलंबित' : 'Pending'}</span>
        </div>

        {kycPending.length === 0 ? (
          <div style={{ color: '#64748b', textAlign: 'center', padding: '24px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
            ✓ {language === 'mr' ? 'सर्व वापरकर्त्यांची केवायसी पडताळणी पूर्ण झाली आहे.' : (language === 'hi' ? 'सभी उपयोगकर्ताओं का केवाईसी सत्यापित है।' : 'All registered users are fully KYC verified.')}
          </div>
        ) : (
          <div className="table-container">
            <table className="clean-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Phone</th>
                  <th>Location</th>
                  <th>Document Type</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {kycPending.map((u) => (
                  <tr key={u.user_id}>
                    <td style={{ fontWeight: 700 }}>#{u.user_id}</td>
                    <td style={{ fontWeight: 700, color: '#0f172a' }}>{u.name}</td>
                    <td><span className="badge badge-blue">{u.role.toUpperCase()}</span></td>
                    <td style={{ color: '#475569' }}>+91 {u.phone}</td>
                    <td style={{ color: '#64748b' }}>{u.location}</td>
                    <td>{u.document_type}</td>
                    <td><span className="badge badge-amber">{u.status}</span></td>
                    <td>
                      <button 
                        className="btn btn-primary" 
                        style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                        onClick={() => handleVerifyUser(u.user_id)}
                        disabled={loadingAction}
                      >
                        <CheckCircle size={14} /> Approve KYC
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 5. Dispute Oversight & Resolution Center */}
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <Scale size={18} color="#dc2626" />
            <span>{language === 'mr' ? 'तक्रार निवारण आणि एस्क्रो सेटलमेंट केंद्र' : (language === 'hi' ? 'विवाद निवारण एवं एस्क्रो निपटान केंद्र' : 'Dispute Oversight & Escrow Settlement Center')}</span>
          </h2>
          <span className="badge badge-amber">{disputes.length} {language === 'mr' ? 'तक्रारी' : 'Claims'}</span>
        </div>

        {disputes.length === 0 ? (
          <div style={{ color: '#64748b', textAlign: 'center', padding: '24px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
            ✓ {language === 'mr' ? 'सध्या कोणतेही सक्रिय वाद किंवा तक्रारी नाहीत.' : (language === 'hi' ? 'वर्तमान में कोई सक्रिय विवाद दर्ज नहीं है।' : 'Zero active dispute claims reported.')}
          </div>
        ) : (
          <div className="table-container">
            <table className="clean-table">
              <thead>
                <tr>
                  <th>Dispute ID</th>
                  <th>Order ID</th>
                  <th>Claim Reason</th>
                  <th>Status</th>
                  <th>Admin Notes</th>
                  <th>Settlement Action</th>
                </tr>
              </thead>
              <tbody>
                {disputes.map((d) => (
                  <tr key={d.id}>
                    <td style={{ fontWeight: 700 }}>#{d.id}</td>
                    <td style={{ fontWeight: 700, color: '#2563eb' }}>Order #{d.order_id}</td>
                    <td style={{ color: '#0f172a', fontWeight: 600 }}>{d.reason}</td>
                    <td>
                      <span className={d.status === 'RESOLVED' ? 'badge badge-green' : 'badge badge-amber'}>
                        {d.status}
                      </span>
                    </td>
                    <td style={{ color: '#64748b', fontSize: '0.82rem' }}>
                      {d.admin_notes || 'Pending administrator review'}
                    </td>
                    <td>
                      {d.status === 'OPEN' ? (
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '6px 10px', fontSize: '0.75rem', background: '#15803d' }}
                            onClick={() => handleResolveDispute(d.id, 'RELEASE_TO_FARMER')}
                            disabled={loadingAction}
                            title="Release escrow payout to farmer"
                          >
                            Release Farmer
                          </button>
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '6px 10px', fontSize: '0.75rem', borderColor: '#fca5a5', color: '#dc2626' }}
                            onClick={() => handleResolveDispute(d.id, 'REFUND_BUYER')}
                            disabled={loadingAction}
                            title="Refund escrow back to buyer"
                          >
                            Refund Buyer
                          </button>
                        </div>
                      ) : (
                        <span style={{ color: '#16a34a', fontSize: '0.8rem', fontWeight: 700 }}>
                          ✓ Resolved
                        </span>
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
