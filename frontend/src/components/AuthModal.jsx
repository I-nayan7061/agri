import React, { useState } from 'react';
import { X, ShieldCheck, Phone, User, MapPin, CheckCircle, ArrowRight } from 'lucide-react';
import { api } from '../services/api';

export default function AuthModal({ isOpen, onClose, initialMode = 'login', onLoginSuccess, language, t }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [role, setRole] = useState('farmer'); // 'farmer', 'buyer', 'transporter', 'admin'
  const [phone, setPhone] = useState('9876543210');
  const [name, setName] = useState('Ramesh Patil');
  const [village, setVillage] = useState('Baramati, Pune');
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('123456');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    if (selectedRole === 'farmer') {
      setName('Ramesh Patil');
      setPhone('9876543210');
      setVillage('Baramati, Pune');
    } else if (selectedRole === 'buyer') {
      setName('ABC Foods & Retails (Vikram Mehta)');
      setPhone('9123456780');
      setVillage('Vashi, Navi Mumbai');
    } else if (selectedRole === 'transporter') {
      setName('Sanjay Shinde (Shinde Roadlines)');
      setPhone('9888777666');
      setVillage('Hadapsar, Pune');
    } else if (selectedRole === 'admin') {
      setName('Super Administrator');
      setPhone('9999900000');
      setVillage('AgroMitra Central, Pune');
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    await api.sendOtp(phone, role);
    setOtpStep(true);
    setLoading(false);
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await api.verifyOtp({
      phone,
      otp: otpCode,
      name,
      role,
      village_or_city: village,
      preferred_language: language
    });
    setLoading(false);
    if (res.success) {
      onLoginSuccess(res.user);
      onClose();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content animate-fade-in" style={{ padding: '28px', maxWidth: '500px' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              {mode === 'login' ? (t?.auth?.signInTitle || 'Sign In to AgroMitraX') : (t?.auth?.registerTitle || 'Create AgroMitraX Account')}
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#64748b', margin: '4px 0 0 0' }}>
              {t?.auth?.subtitle || 'Select your role to access your dedicated dashboard'}
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {/* Role Selector Tabs */}
        <div style={{ marginBottom: '20px' }}>
          <label className="form-label">{t?.auth?.selectRole || 'Select User Role'}</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
            {[
              { 
                key: 'farmer', 
                label: t?.roles?.farmer || '👨‍🌾 Farmer', 
                desc: language === 'mr' ? 'बाजार भाव आणि थेट खरेदीदार' : (language === 'hi' ? 'मंडी भाव एवं सीधे खरीदार' : 'Market prices & direct buyers') 
              },
              { 
                key: 'buyer', 
                label: t?.roles?.buyer || '🏭 Buyer / Enterprise', 
                desc: language === 'mr' ? 'थेट खरेदी आणि सुरक्षित एस्क्रो' : (language === 'hi' ? 'सीधी खरीद एवं सुरक्षित एस्क्रो' : 'Bulk procurement & verified lots') 
              },
              { 
                key: 'transporter', 
                label: t?.roles?.transporter || '🚚 Transporter', 
                desc: language === 'mr' ? 'वाहतूक भाडे आणि थेट ट्रॅकिंग' : (language === 'hi' ? 'भाड़ा ट्रिप एवं लाइव ट्रैकिंग' : 'Freight loads & live tracking') 
              },
              { 
                key: 'admin', 
                label: t?.roles?.admin || '👨‍💼 Admin Portal', 
                desc: language === 'mr' ? 'व्यवस्थापन, केवायसी व तक्रार' : (language === 'hi' ? 'निगरानी, केवाईसी व मंडी डेटा' : 'Oversight, KYC & Mandi data') 
              }
            ].map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => handleRoleChange(r.key)}
                style={{
                  background: role === r.key ? '#f0fdf4' : '#ffffff',
                  border: role === r.key ? '2px solid #16a34a' : '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: role === r.key ? '#15803d' : '#0f172a' }}>
                  {r.label}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>
                  {r.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Form Body */}
        {!otpStep ? (
          <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {mode === 'register' && (
              <div>
                <label className="form-label">{t?.auth?.nameLabel || 'Full Name / Business Name'}</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required 
                />
              </div>
            )}

            <div>
              <label className="form-label">{t?.auth?.phoneLabel || 'Mobile Number (10-digits)'}</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="tel" 
                  className="form-input" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)} 
                  placeholder="9876543210"
                  required 
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="form-label">{t?.auth?.locationLabel || 'Village / City / Location'}</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={village} 
                  onChange={(e) => setVillage(e.target.value)} 
                  required 
                />
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '6px' }} disabled={loading}>
              <span>{loading ? (t?.common?.loading || 'Sending...') : (t?.auth?.sendOtp || 'Continue with OTP')}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '12px', borderRadius: '8px', fontSize: '0.82rem', color: '#15803d' }}>
              ✓ {t?.auth?.otpSentMessage || "Demo OTP sent to mobile number."} (Code: <strong>123456</strong>)
            </div>

            <div>
              <label className="form-label">{t?.auth?.enterOtpLabel || 'Enter 6-Digit OTP'}</label>
              <input 
                type="text" 
                className="form-input" 
                value={otpCode} 
                onChange={(e) => setOtpCode(e.target.value)} 
                maxLength={6}
                required 
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '6px' }} disabled={loading}>
              <span>{loading ? (t?.common?.loading || 'Verifying...') : (t?.auth?.verifyBtn || 'Verify & Enter Portal')}</span>
            </button>

            <button 
              type="button" 
              onClick={() => setOtpStep(false)}
              style={{ background: 'transparent', border: 'none', color: '#64748b', fontSize: '0.82rem', cursor: 'pointer', textAlign: 'center' }}
            >
              ← {language === 'mr' ? 'मोबाईल नंबर बदला' : (language === 'hi' ? 'मोबाइल नंबर बदलें' : 'Change Mobile Number')}
            </button>
          </form>
        )}

        {/* Toggle Login / Register */}
        <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '20px', paddingTop: '14px', textAlign: 'center', fontSize: '0.85rem', color: '#64748b' }}>
          {mode === 'login' ? (
            <span>
              {t?.auth?.needAccount || "New to AgroMitraX?"}{' '}
              <button 
                onClick={() => setMode('register')} 
                style={{ background: 'transparent', border: 'none', color: '#16a34a', fontWeight: 700, cursor: 'pointer' }}
              >
                {t?.nav?.register || "Register"}
              </button>
            </span>
          ) : (
            <span>
              {t?.auth?.haveAccount || "Already have an account?"}{' '}
              <button 
                onClick={() => setMode('login')} 
                style={{ background: 'transparent', border: 'none', color: '#16a34a', fontWeight: 700, cursor: 'pointer' }}
              >
                {t?.nav?.login || "Sign In"}
              </button>
            </span>
          )}
        </div>

      </div>
    </div>
  );
}
