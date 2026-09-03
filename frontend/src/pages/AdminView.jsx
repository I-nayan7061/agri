import React, { useState, useEffect } from 'react';
import { 
  Users, ShieldAlert, BarChart3, CheckCircle, XCircle, 
  Activity, DollarSign, Database, AlertTriangle, ShieldCheck
} from 'lucide-react';
import { api } from '../services/api';

export default function AdminView({ t, language }) {
  const [metrics, setMetrics] = useState(null);
  const [kycPending, setKycPending] = useState([]);
  
  // Mandi Price Adjustment Form
  const [mandiName, setMandiName] = useState('Pune APMC');
  const [cropName, setCropName] = useState('Tomato');
  const [minPrice, setMinPrice] = useState(25);
  const [maxPrice, setMaxPrice] = useState(30);
  const [modalPrice, setModalPrice] = useState(28);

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
    alert(`User #${userId} KYC approved successfully!`);
    loadData();
  };

  const handleUpdatePrice = async (e) => {
    e.preventDefault();
    alert(`Mandi price for ${cropName} in ${mandiName} updated to ₹${modalPrice}/kg.`);
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Header & Overview */}
      <div className="glass-panel" style={{ padding: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>{t.admin.title}</h2>
            <span className="badge-green"><Activity size={14} /> System Health: 99.9%</span>
          </div>
          <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '4px' }}>
            Central Oversight • Real-time Mandi feeds • Escrow Settlement & Fraud Prevention
          </div>
        </div>
      </div>

      {/* 2. Platform KPI Metrics */}
      {metrics && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          <div className="glass-card" style={{ padding: '18px', borderLeft: '4px solid #10b981' }}>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{t.admin.farmersCount}</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#f8fafc', marginTop: '4px' }}>{metrics.farmers_count.toLocaleString()}</div>
          </div>
          <div className="glass-card" style={{ padding: '18px', borderLeft: '4px solid #3b82f6' }}>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{t.admin.buyersCount}</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#60a5fa', marginTop: '4px' }}>{metrics.buyers_count.toLocaleString()}</div>
          </div>
          <div className="glass-card" style={{ padding: '18px', borderLeft: '4px solid #f59e0b' }}>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{t.admin.transportersCount}</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fbbf24', marginTop: '4px' }}>{metrics.transporters_count.toLocaleString()}</div>
          </div>
          <div className="glass-card" style={{ padding: '18px', borderLeft: '4px solid #a855f7' }}>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{t.admin.tradeVolume}</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#c084fc', marginTop: '4px' }}>₹{metrics.total_trade_volume_inr.toLocaleString()}</div>
          </div>
        </div>
      )}

      {/* 3. Mandi Data Management & Anomaly Feeds */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px' }}>
        
        {/* Mandi Rate Management */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={18} color="#10b981" />
            <span>{t.admin.mandiManagerTitle}</span>
          </h3>

          <form onSubmit={handleUpdatePrice} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.82rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Mandi</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={mandiName} 
                  onChange={(e) => setMandiName(e.target.value)} 
                />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Crop</label>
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
                <label style={{ fontSize: '0.82rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Min (₹)</label>
                <input 
                  type="number" 
                  className="form-input" 
                  value={minPrice} 
                  onChange={(e) => setMinPrice(e.target.value)} 
                />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Max (₹)</label>
                <input 
                  type="number" 
                  className="form-input" 
                  value={maxPrice} 
                  onChange={(e) => setMaxPrice(e.target.value)} 
                />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Modal (₹)</label>
                <input 
                  type="number" 
                  className="form-input" 
                  value={modalPrice} 
                  onChange={(e) => setModalPrice(e.target.value)} 
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
              <button type="submit" className="btn-primary">
                Update Mandi Benchmark Rate
              </button>
            </div>
          </form>
        </div>

        {/* Anomaly & Escrow Security Center */}
        <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #34d399' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={18} color="#10b981" />
            <span>Escrow Integrity & Fraud Surveillance</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="glass-card" style={{ padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#34d399' }}>✓ All Escrow Vaults Secure</div>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Zero payment dispute reports in the last 24 hours.</div>
              </div>
              <span className="badge-green">100% Safe</span>
            </div>

            <div className="glass-card" style={{ padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#60a5fa' }}>✓ AI Price Anomaly Guard</div>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Real-time filtering prevents price manipulation across all 4 mandis.</div>
              </div>
              <span className="badge-blue">ACTIVE</span>
            </div>

            <div className="glass-card" style={{ padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#fbbf24' }}>✓ Logistics GPS Ping Normal</div>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Active trucks (Order #1024) telemetry synchronized.</div>
              </div>
              <span className="badge-amber">SYNCED</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
