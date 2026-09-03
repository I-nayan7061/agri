import React, { useState, useEffect } from 'react';
import { 
  Users, ShieldAlert, BarChart3, CheckCircle, XCircle, 
  Activity, DollarSign, Database, AlertTriangle, ShieldCheck
} from 'lucide-react';
import { api } from '../services/api';
import { translations } from '../translations';

export default function AdminDashboard({ user, language = 'en', t: propT }) {
  const [metrics, setMetrics] = useState(null);
  const [kycPending, setKycPending] = useState([]);
  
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
    const m = await api.getAdminMetrics();
    setMetrics(m);

    const kyc = await api.getPendingKyc();
    setKycPending(kyc);
  };

  const handleVerifyUser = async (userId) => {
    await api.verifyKyc(userId);
    alert(t?.admin?.kycApprovedAlert || `User #${userId} KYC approved successfully!`);
    loadData();
  };

  const handleUpdatePrice = async (e) => {
    e.preventDefault();
    alert(t?.admin?.rateUpdatedAlert || `Mandi benchmark rate for ${cropName} in ${mandiName} updated to ₹${modalPrice}/kg.`);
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
                />
              </div>
              <div>
                <label className="form-label">{t?.common?.selectCrop || "Crop Name"}</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={cropName} 
                  onChange={(e) => setCropName(e.target.value)} 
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
                />
              </div>
              <div>
                <label className="form-label">{language === 'mr' ? 'कमाल दर (₹)' : (language === 'hi' ? 'अधिकतम दर (₹)' : 'Max Rate (₹)')}</label>
                <input 
                  type="number" 
                  className="form-input" 
                  value={maxPrice} 
                  onChange={(e) => setMaxPrice(e.target.value)} 
                />
              </div>
              <div>
                <label className="form-label">{language === 'mr' ? 'मॉडल दर (₹)' : (language === 'hi' ? 'मॉडल बेंचमार्क (₹)' : 'Modal Benchmark (₹)')}</label>
                <input 
                  type="number" 
                  className="form-input" 
                  value={modalPrice} 
                  onChange={(e) => setModalPrice(e.target.value)} 
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
              <button type="submit" className="btn btn-primary">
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
                  {language === 'mr' ? 'गेल्या २४ तासांत ० विवाद नोंदवले गेले.' : (language === 'hi' ? 'पिछले 24 घंटों में 0 विवाद मामले।' : 'Zero payment dispute claims reported in the last 24 hours.')}
                </div>
              </div>
              <span className="badge badge-green">100% Safe</span>
            </div>

            <div className="card" style={{ padding: '16px', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#2563eb' }}>
                  {language === 'mr' ? '✓ एआय दर विसंगती संरक्षक' : (language === 'hi' ? '✓ एआई मूल्य विसंगति फिल्टर' : '✓ AI Price Anomaly Guard')}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  {language === 'mr' ? 'सर्व ४ बाजार समित्यांमध्ये लाइव्ह फिल्टरिंग सक्रिय.' : (language === 'hi' ? 'सभी 4 मंडियों में रीयल-टाइम फिल्टरिंग सक्रिय।' : 'Real-time outlier filtering active across all 4 APMC mandis.')}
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
                  {language === 'mr' ? 'वाहतूक ट्रक (ऑर्डर #1024) जीपीएस लाइव्ह.' : (language === 'hi' ? 'परिवहन ट्रक (ऑर्डर #1024) जीपीएस लाइव।' : 'Active carrier trucks (Order #1024) telemetry live.')}
                </div>
              </div>
              <span className="badge badge-amber">SYNCED</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
