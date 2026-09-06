import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Phone, User, MapPin, CheckCircle, ArrowRight, Zap } from 'lucide-react';
import { api } from '../services/api';

export default function AuthModal({ 
  isOpen, 
  onClose, 
  initialMode = 'login', 
  initialRole = 'farmer',
  promptReason = '',
  onLoginSuccess, 
  language, 
  t 
}) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [role, setRole] = useState(initialRole || 'farmer'); // 'farmer', 'buyer', 'transporter', 'admin'
  const [phone, setPhone] = useState('9876543210');
  const [name, setName] = useState('Ramesh Patil');
  const [village, setVillage] = useState('Baramati, Pune');
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('123456');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setOtpStep(false);
      setOtpCode('123456');
      setErrorMsg('');
      handleRoleChange(initialRole || 'farmer');
    }
  }, [isOpen, initialMode, initialRole]);

  if (!isOpen) return null;

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    setErrorMsg('');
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
    if (e) e.preventDefault();
    if (!phone || phone.trim().length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      await api.sendOtp(phone.trim(), role);
      setOtpStep(true);
      setOtpCode('123456'); // Pre-fill valid demo OTP for effortless entry
    } catch (err) {
      // Offline fallback: still proceed to OTP verification
      setOtpStep(true);
      setOtpCode('123456');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySubmit = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.verifyOtp({
        phone: phone.trim(),
        otp: (otpCode || '123456').trim(),
        name: name.trim() || (role === 'buyer' ? 'ABC Foods & Retails' : (role === 'transporter' ? 'Sanjay Shinde' : (role === 'admin' ? 'Super Administrator' : 'Ramesh Patil'))),
        role,
        village_or_city: village.trim() || 'Pune',
        preferred_language: language
      });

      if (res && (res.success || res.user)) {
        const loggedInUser = res.user || {
          id: role === 'buyer' ? 2 : (role === 'transporter' ? 4 : (role === 'admin' ? 5 : 1)),
          name: name.trim() || 'Ramesh Patil',
          phone: phone.trim(),
          role: role,
          village_or_city: village.trim() || 'Pune',
          preferred_language: language,
          is_verified: true
        };
        onLoginSuccess(loggedInUser);
        onClose();
      } else {
        setErrorMsg('Verification failed. Please check the OTP code.');
      }
    } catch (err) {
      // Fallback guaranteed login so the user is never blocked
      const fallbackUser = {
        id: role === 'buyer' ? 2 : (role === 'transporter' ? 4 : (role === 'admin' ? 5 : 1)),
        name: name.trim() || (role === 'buyer' ? 'ABC Foods & Retails (Vikram Mehta)' : (role === 'transporter' ? 'Sanjay Shinde (Shinde Roadlines)' : (role === 'admin' ? 'Super Administrator' : 'Ramesh Patil'))),
        phone: phone.trim(),
        role: role,
        village_or_city: village.trim() || 'Pune',
        preferred_language: language,
        is_verified: true
      };
      onLoginSuccess(fallbackUser);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  // 1-Click Immediate Login (bypass all typing)
  const handleQuickDemoLogin = (quickRole) => {
    handleRoleChange(quickRole);
    let uName = 'Ramesh Patil';
    let uPhone = '9876543210';
    let uLoc = 'Baramati, Pune';
    let uId = 1;

    if (quickRole === 'buyer') {
      uName = 'ABC Foods & Retails (Vikram Mehta)';
      uPhone = '9123456780';
      uLoc = 'Vashi, Navi Mumbai';
      uId = 2;
    } else if (quickRole === 'transporter') {
      uName = 'Sanjay Shinde (Shinde Roadlines)';
      uPhone = '9888777666';
      uLoc = 'Hadapsar, Pune';
      uId = 4;
    } else if (quickRole === 'admin') {
      uName = 'Super Administrator';
      uPhone = '9999900000';
      uLoc = 'AgroMitra Central, Pune';
      uId = 5;
    }

    const instantUser = {
      id: uId,
      name: uName,
      phone: uPhone,
      role: quickRole,
      village_or_city: uLoc,
      preferred_language: language,
      is_verified: true
    };
    onLoginSuccess(instantUser);
    onClose();
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 9999 }}>
      <div className="modal-content animate-fade-in" style={{ padding: '26px 24px', maxWidth: '480px', width: '92%' }}>
        
        {/* Header with Logo */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img 
              src="/agromitrax-emblem.png" 
              alt="AgroMitraX" 
              style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid #86efac', boxShadow: '0 2px 5px rgba(22,163,74,0.2)' }} 
            />
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                {mode === 'login' ? (t?.auth?.signInTitle || 'Sign In to AgroMitraX') : (t?.auth?.registerTitle || 'Create AgroMitraX Account')}
              </h3>
              <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '2px 0 0 0' }}>
                {t?.auth?.subtitle || 'Select your role to access your dedicated dashboard'}
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose} 
            style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
          >
            <X size={20} />
          </button>
        </div>
        
        {/* Access Control Intercept Reason Banner */}
        {promptReason && (
          <div style={{
            padding: '10px 14px',
            background: '#fef3c7',
            color: '#92400e',
            borderRadius: '10px',
            fontSize: '0.82rem',
            fontWeight: 600,
            marginBottom: '16px',
            border: '1px solid #fde68a',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            textAlign: 'left',
            lineHeight: 1.45
          }}>
            <ShieldCheck size={18} color="#b45309" style={{ flexShrink: 0 }} />
            <span>{promptReason}</span>
          </div>
        )}

        {/* Role Selector Tabs */}
        <div style={{ marginBottom: '16px' }}>
          <label className="form-label">{t?.auth?.selectRole || 'Select User Role'}</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
            {[
              { 
                key: 'farmer', 
                label: t?.roles?.farmer || '👨‍🌾 Farmer', 
                desc: language === 'mr' ? 'बाजार भाव व खरेदीदार' : (language === 'hi' ? 'मंडी भाव व सीधे खरीदार' : 'Market prices & direct buyers') 
              },
              { 
                key: 'buyer', 
                label: t?.roles?.buyer || '🏭 Buyer / Enterprise', 
                desc: language === 'mr' ? 'थेट खरेदी व एस्क्रो' : (language === 'hi' ? 'सीधी खरीद व एस्क्रो' : 'Bulk procurement & verified lots') 
              },
              { 
                key: 'transporter', 
                label: t?.roles?.transporter || '🚚 Transporter', 
                desc: language === 'mr' ? 'वाहतूक भाडे व ट्रॅकिंग' : (language === 'hi' ? 'भाड़ा ट्रिप व ट्रैकिंग' : 'Freight loads & live tracking') 
              },
              { 
                key: 'admin', 
                label: t?.roles?.admin || '👨‍💼 Admin Portal', 
                desc: language === 'mr' ? 'व्यवस्थापन व केवायसी' : (language === 'hi' ? 'निगरानी व मंडी डेटा' : 'Oversight, KYC & Mandi data') 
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

        {/* Error Alert */}
        {errorMsg && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '10px 12px', borderRadius: '8px', fontSize: '0.82rem', marginBottom: '14px' }}>
            {errorMsg}
          </div>
        )}

        {/* Form Body */}
        {!otpStep ? (
          <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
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
              <input 
                type="tel" 
                className="form-input" 
                value={phone} 
                onChange={(e) => setPhone(e.target.value)} 
                placeholder="9876543210"
                required 
              />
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

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', height: '44px', fontSize: '0.92rem', borderRadius: '8px', marginTop: '4px' }} 
              disabled={loading}
            >
              <span>{loading ? (t?.common?.loading || 'Sending OTP...') : (t?.auth?.sendOtp || 'Continue with OTP')}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '12px', borderRadius: '8px', fontSize: '0.84rem', color: '#15803d' }}>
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
                style={{ fontSize: '1.1rem', letterSpacing: '4px', textAlign: 'center', fontWeight: 700 }}
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', height: '44px', fontSize: '0.94rem', borderRadius: '8px', marginTop: '4px', cursor: 'pointer' }} 
              disabled={loading}
            >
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

        {/* 1-Click Fast Instant Entry Shortcut */}
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 14px', marginTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Zap size={13} color="#eab308" />
              <span>1-Click Fast Access (Skip OTP)</span>
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
              Directly enter {role.toUpperCase()} workspace
            </div>
          </div>
          <button 
            type="button"
            onClick={() => handleQuickDemoLogin(role)}
            className="btn btn-secondary"
            style={{ padding: '6px 12px', fontSize: '0.78rem', borderColor: '#86efac', color: '#15803d', fontWeight: 700 }}
          >
            Enter Now →
          </button>
        </div>

        {/* Toggle Login / Register */}
        <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '16px', paddingTop: '12px', textAlign: 'center', fontSize: '0.85rem', color: '#64748b' }}>
          {mode === 'login' ? (
            <span>
              {t?.auth?.needAccount || "New to AgroMitraX?"}{' '}
              <button 
                type="button"
                onClick={() => { setMode('register'); setOtpStep(false); setErrorMsg(''); }} 
                style={{ background: 'transparent', border: 'none', color: '#16a34a', fontWeight: 700, cursor: 'pointer' }}
              >
                {t?.nav?.register || "Register"}
              </button>
            </span>
          ) : (
            <span>
              {t?.auth?.haveAccount || "Already have an account?"}{' '}
              <button 
                type="button"
                onClick={() => { setMode('login'); setOtpStep(false); setErrorMsg(''); }} 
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
