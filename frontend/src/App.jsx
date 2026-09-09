import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import AuthModal from './components/AuthModal';
import VoiceModal from './components/VoiceModal';
import MarketDirectory from './pages/MarketDirectory';
import FarmerDashboard from './pages/FarmerDashboard';
import BuyerDashboard from './pages/BuyerDashboard';
import TransporterDashboard from './pages/TransporterDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { translations } from './translations';

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('agromitra_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }); // null = Guest / Landing Page, or { id, name, role, phone, village_or_city }
  
  const [currentView, setCurrentView] = useState(() => {
    try {
      const saved = localStorage.getItem('agromitra_user');
      return saved ? 'dashboard' : 'home';
    } catch {
      return 'home';
    }
  }); // 'home' | 'directory' | 'dashboard'

  const [targetMarketId, setTargetMarketId] = useState(null);
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('agromitra_language') || 'en';
  });
  
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authRole, setAuthRole] = useState('farmer');
  const [authPromptReason, setAuthPromptReason] = useState('');
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);

  const t = translations[language] || translations.en;

  // Listen to 401 unauthenticated events from Axios interceptor
  useEffect(() => {
    const handleAuthRequiredEvent = (e) => {
      const reason = e?.detail?.message || "Sign in or create an account to perform this action.";
      handleRequireAuth(reason, 'login');
    };
    window.addEventListener('agromitra_auth_required', handleAuthRequiredEvent);
    return () => window.removeEventListener('agromitra_auth_required', handleAuthRequiredEvent);
  }, []);

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    localStorage.setItem('agromitra_language', newLang);
  };

  const handleOpenAuth = (mode = 'login', role = 'farmer', reason = '') => {
    setAuthMode(mode);
    setAuthRole(role || 'farmer');
    setAuthPromptReason(reason || '');
    setAuthModalOpen(true);
  };

  const handleRequireAuth = (reason = '', preferredMode = 'login', preferredRole = 'farmer') => {
    handleOpenAuth(preferredMode, preferredRole, reason);
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('agromitra_user', JSON.stringify(userData));
    setAuthModalOpen(false);
    setCurrentView('dashboard');
    if (userData?.preferred_language && ['en', 'hi', 'mr'].includes(userData.preferred_language)) {
      handleLanguageChange(userData.preferred_language);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('agromitra_user');
    setCurrentView('home');
  };

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('agromitra_user', JSON.stringify(updatedUser));
  };

  const handleSwitchRole = (newRole) => {
    if (!user) return;
    let newName = user.name;
    let newVillage = user.village_or_city;
    let newId = user.id;

    if (newRole === 'farmer') {
      newName = 'Ramesh Patil';
      newVillage = 'Baramati, Pune';
      newId = 1;
    } else if (newRole === 'buyer') {
      newName = 'ABC Foods & Retails (Vikram Mehta)';
      newVillage = 'Vashi, Navi Mumbai';
      newId = 2;
    } else if (newRole === 'transporter') {
      newName = 'Sanjay Shinde (Shinde Roadlines)';
      newVillage = 'Hadapsar, Pune';
      newId = 4;
    } else if (newRole === 'admin') {
      newName = 'Super Administrator';
      newVillage = 'AgroMitra Central, Pune';
      newId = 5;
    }

    const updatedUser = {
      ...user,
      id: newId,
      name: newName,
      role: newRole,
      village_or_city: newVillage
    };
    setUser(updatedUser);
    localStorage.setItem('agromitra_user', JSON.stringify(updatedUser));
    setCurrentView('dashboard');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
      
      {/* Top Navbar (for Guest / Landing Page and Standalone Directory) */}
      {(!user || currentView !== 'dashboard') && (
        <Navbar
          user={user}
          onOpenAuth={handleOpenAuth}
          onLogout={handleLogout}
          language={language}
          onLanguageChange={handleLanguageChange}
          onOpenVoice={() => setVoiceModalOpen(true)}
          onNavigateHome={() => {
            if (user) {
              setCurrentView('dashboard');
            } else {
              setCurrentView('home');
            }
          }}
          onNavigateMarkets={() => {
            setTargetMarketId(null);
            setCurrentView('directory');
          }}
          onSwitchRole={handleSwitchRole}
          t={t}
        />
      )}

      {/* Main Content Area */}
      <main style={{ flex: 1 }}>
        {currentView === 'directory' ? (
          <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '16px 20px' }}>
            <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button 
                onClick={() => setCurrentView(user ? 'dashboard' : 'home')} 
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                ← {user ? 'Back to Dashboard' : 'Back to Home'}
              </button>
            </div>
            <MarketDirectory 
              user={user}
              onRequireAuth={handleRequireAuth}
              language={language} 
              t={t} 
              initialMarketId={targetMarketId} 
            />
          </div>
        ) : !user ? (
          <LandingPage
            onOpenAuth={handleOpenAuth}
            onOpenVoice={() => setVoiceModalOpen(true)}
            onExploreMarkets={(marketId) => {
              setTargetMarketId(marketId || null);
              setCurrentView('directory');
            }}
            language={language}
            t={t}
          />
        ) : (
          <div>
            {user.role === 'farmer' && (
              <FarmerDashboard 
                user={user} 
                onRequireAuth={handleRequireAuth}
                language={language} 
                onLanguageChange={handleLanguageChange}
                onLogout={handleLogout}
                onSwitchRole={handleSwitchRole}
                onOpenVoice={() => setVoiceModalOpen(true)}
                onNavigateMarkets={() => {
                  setTargetMarketId(null);
                  setCurrentView('directory');
                }}
                onUpdateUser={handleUpdateUser}
                t={t} 
              />
            )}
            {user.role === 'buyer' && (
              <BuyerDashboard 
                user={user} 
                onRequireAuth={handleRequireAuth}
                language={language} 
                onLanguageChange={handleLanguageChange}
                onLogout={handleLogout}
                onSwitchRole={handleSwitchRole}
                onOpenVoice={() => setVoiceModalOpen(true)}
                onNavigateMarkets={() => {
                  setTargetMarketId(null);
                  setCurrentView('directory');
                }}
                onUpdateUser={handleUpdateUser}
                t={t} 
              />
            )}
            {user.role === 'transporter' && (
              <TransporterDashboard 
                user={user} 
                onRequireAuth={handleRequireAuth}
                language={language} 
                onLanguageChange={handleLanguageChange}
                onLogout={handleLogout}
                onSwitchRole={handleSwitchRole}
                onOpenVoice={() => setVoiceModalOpen(true)}
                onNavigateMarkets={() => {
                  setTargetMarketId(null);
                  setCurrentView('directory');
                }}
                onUpdateUser={handleUpdateUser}
                t={t} 
              />
            )}
            {user.role === 'admin' && (
              <AdminDashboard 
                user={user} 
                onRequireAuth={handleRequireAuth}
                language={language} 
                t={t} 
              />
            )}
          </div>
        )}
      </main>

      {/* Footer (for Guest / Landing Page and Standalone Directory) */}
      {(!user || currentView !== 'dashboard') && (
        <footer style={{ background: '#ffffff', borderTop: '1px solid #e2e8f0', padding: '24px 20px', textAlign: 'center', color: '#64748b', fontSize: '0.82rem' }}>
          <div style={{ maxWidth: '1360px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <img 
                src="/agromitrax-emblem.png" 
                alt="AgroMitraX" 
                style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }} 
              />
              <span style={{ fontWeight: 800, color: '#0f172a' }}>
                Agro<span style={{ color: '#ea580c' }}>Mitra</span><span style={{ color: '#1d4ed8' }}>X</span> © 2026 — Smart India Hackathon (SIH) Agriculture Innovation
              </span>
            </div>
            <div style={{ fontWeight: 600, color: '#475569' }}>
              Connect • Trade • Grow — {t.tagline}
            </div>
          </div>
        </footer>
      )}

      {/* Auth Modal (Login / Register) */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
        initialRole={authRole}
        promptReason={authPromptReason}
        onLoginSuccess={handleLoginSuccess}
        language={language}
        t={t}
      />

      {/* AgroMitra Voice Assistant Modal */}
      <VoiceModal
        isOpen={voiceModalOpen}
        onClose={() => setVoiceModalOpen(false)}
        onNavigateMarket={(mId) => {
          setTargetMarketId(mId);
          setVoiceModalOpen(false);
          setCurrentView('directory');
        }}
        language={language}
        t={t}
      />

    </div>
  );
}
