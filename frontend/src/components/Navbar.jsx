import React from 'react';
import { Sprout, Globe, Mic, LogIn, LogOut, UserCheck, ShieldCheck, Store } from 'lucide-react';

export default function Navbar({ 
  user, 
  onOpenAuth, 
  onLogout, 
  language, 
  onLanguageChange, 
  onOpenVoice,
  onNavigateHome,
  onNavigateMarkets,
  onSwitchRole,
  t
}) {
  return (
    <header style={{ 
      background: '#ffffff', 
      borderBottom: '1px solid #e2e8f0', 
      position: 'sticky', 
      top: 0, 
      zIndex: 100,
      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
      width: '100%'
    }}>
      <div style={{ 
        width: '100%',
        maxWidth: '1280px', 
        margin: '0 auto', 
        padding: '10px 14px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        gap: '8px',
        boxSizing: 'border-box'
      }}>
        
        {/* Brand Logo & Name */}
        <div 
          onClick={onNavigateHome} 
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', flexShrink: 0 }}
        >
          <img 
            src="/agromitrax-emblem.png" 
            alt="AgroMitraX Logo" 
            style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '50%',
              objectFit: 'cover',
              boxShadow: '0 2px 6px rgba(22, 163, 74, 0.22)',
              border: '1.5px solid #86efac'
            }} 
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <span style={{ fontSize: '1.2rem', fontWeight: 900, color: '#14532d', letterSpacing: '-0.02em', lineHeight: 1 }}>
                Agro<span style={{ color: '#ea580c' }}>Mitra</span><span style={{ color: '#1d4ed8' }}>X</span>
              </span>
            </div>
            <div style={{ fontSize: '0.62rem', fontWeight: 700, color: '#64748b', letterSpacing: '0.6px', textTransform: 'uppercase', marginTop: '2px' }}>
              Connect • Trade • Grow
            </div>
          </div>
        </div>

        {/* Center / Right Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'nowrap' }}>
          
          {/* Quick APMC Markets Directory Link */}
          <button
            onClick={onNavigateMarkets}
            className="btn btn-secondary"
            style={{ 
              borderColor: '#cbd5e1', 
              color: '#0f172a', 
              background: '#f8fafc',
              padding: '6px 12px',
              fontSize: '0.78rem',
              borderRadius: '8px',
              gap: '4px'
            }}
            title={t?.nav?.marketDirectory || "Maharashtra APMC Market Directory"}
          >
            <Store size={14} color="#2563eb" />
            <span style={{ fontWeight: 700 }}>{t?.nav?.marketDirectory || "Markets"}</span>
          </button>

          {/* Voice Assistant Pill */}
          <button
            onClick={onOpenVoice}
            className="btn btn-secondary"
            style={{ 
              borderColor: '#bbf7d0', 
              color: '#15803d', 
              background: '#f0fdf4',
              padding: '6px 10px',
              fontSize: '0.78rem',
              borderRadius: '8px',
              gap: '4px'
            }}
            title={t?.nav?.voiceAssist || "AgroMitra Voice Assistant"}
          >
            <Mic size={14} color="#16a34a" />
            <span style={{ fontWeight: 700 }}>{t?.nav?.voiceAssist || "Voice"}</span>
          </button>

          {/* Language Selector Dropdown */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            background: '#ffffff', 
            borderRadius: '8px', 
            padding: '4px 6px', 
            border: '1px solid #e2e8f0' 
          }}>
            <Globe size={13} color="#64748b" style={{ marginRight: '3px' }} />
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              style={{ 
                background: 'transparent', 
                color: '#1e293b', 
                border: 'none', 
                outline: 'none', 
                fontSize: '0.78rem', 
                fontWeight: 600,
                cursor: 'pointer' 
              }}
            >
              <option value="en">English (EN)</option>
              <option value="hi">हिंदी (HI)</option>
              <option value="mr">मराठी (MR)</option>
            </select>
          </div>

          {/* User Auth Section */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#166534', background: '#dcfce7', padding: '4px 8px', borderRadius: '6px', whiteSpace: 'nowrap' }}>
                {user.name ? user.name.split(' ')[0] : 'User'}
              </span>
              <select
                value={user.role}
                onChange={(e) => onSwitchRole(e.target.value)}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '5px 8px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: '#0f172a',
                  cursor: 'pointer'
                }}
              >
                <option value="farmer">{t?.roles?.farmer || '👨‍🌾 Farmer'}</option>
                <option value="buyer">{t?.roles?.buyer || '🏭 Buyer'}</option>
                <option value="transporter">{t?.roles?.transporter || '🚚 Transport'}</option>
                <option value="admin">{t?.roles?.admin || '👨‍💼 Admin'}</option>
              </select>

              <button 
                onClick={onLogout}
                className="btn btn-secondary"
                style={{ padding: '6px 8px', fontSize: '0.75rem', borderRadius: '8px' }}
                title={t?.nav?.logout || "Sign out"}
              >
                <LogOut size={13} color="#64748b" />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button 
                onClick={() => onOpenAuth('login')} 
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.78rem', borderRadius: '8px', background: '#ffffff', color: '#0f172a', fontWeight: 700 }}
              >
                <span>{t?.nav?.login || 'Login'}</span>
              </button>
              <button 
                onClick={() => onOpenAuth('register')} 
                className="btn btn-primary"
                style={{ padding: '6px 12px', fontSize: '0.78rem', borderRadius: '8px', background: '#16a34a', borderColor: '#16a34a' }}
              >
                <span>{t?.nav?.register || 'Sign Up'}</span>
              </button>
            </div>
          )}

        </div>

      </div>
    </header>
  );
}
