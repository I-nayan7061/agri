import React, { useState } from 'react';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import AuthModal from './components/AuthModal';
import VoiceModal from './components/VoiceModal';
import FarmerDashboard from './pages/FarmerDashboard';
import BuyerDashboard from './pages/BuyerDashboard';
import TransporterDashboard from './pages/TransporterDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { translations } from './translations';

export default function App() {
  const [user, setUser] = useState(null); // null = Landing Page, or { id, name, role, phone, village_or_city }
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('agromitra_language') || 'en';
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);

  const t = translations[language] || translations.en;

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    localStorage.setItem('agromitra_language', newLang);
  };

  const handleOpenAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    if (userData?.preferred_language && ['en', 'hi', 'mr'].includes(userData.preferred_language)) {
      handleLanguageChange(userData.preferred_language);
    }
  };

  const handleLogout = () => {
    setUser(null);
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

    setUser({
      ...user,
      id: newId,
      name: newName,
      role: newRole,
      village_or_city: newVillage
    });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
      
      {/* Top Navbar */}
      <Navbar
        user={user}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
        language={language}
        onLanguageChange={handleLanguageChange}
        onOpenVoice={() => setVoiceModalOpen(true)}
        onNavigateHome={() => setUser(null)}
        onSwitchRole={handleSwitchRole}
        t={t}
      />

      {/* Main Content Area */}
      <main style={{ flex: 1 }}>
        {!user ? (
          <LandingPage
            onOpenAuth={handleOpenAuth}
            onOpenVoice={() => setVoiceModalOpen(true)}
            language={language}
            t={t}
          />
        ) : (
          <div>
            {user.role === 'farmer' && <FarmerDashboard user={user} language={language} t={t} />}
            {user.role === 'buyer' && <BuyerDashboard user={user} language={language} t={t} />}
            {user.role === 'transporter' && <TransporterDashboard user={user} language={language} t={t} />}
            {user.role === 'admin' && <AdminDashboard user={user} language={language} t={t} />}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{ background: '#ffffff', borderTop: '1px solid #e2e8f0', padding: '24px 20px', textAlign: 'center', color: '#64748b', fontSize: '0.82rem' }}>
        <div style={{ maxWidth: '1360px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ fontWeight: 700, color: '#0f172a' }}>
            {t.appName} © 2026 — Smart India Hackathon (SIH) Agriculture Innovation
          </div>
          <div>
            {t.tagline}
          </div>
        </div>
      </footer>

      {/* Auth Modal (Login / Register) */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
        onLoginSuccess={handleLoginSuccess}
        language={language}
        t={t}
      />

      {/* AgroMitra Voice Assistant Modal */}
      <VoiceModal
        isOpen={voiceModalOpen}
        onClose={() => setVoiceModalOpen(false)}
        language={language}
        t={t}
      />

    </div>
  );
}
