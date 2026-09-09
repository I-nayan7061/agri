import React, { useState, useEffect, useRef } from 'react';
import { 
  Menu, 
  X,
  ChevronRight, 
  Globe, 
  Mic, 
  LogOut, 
  Search, 
  Store,
  Settings,
  Camera,
  Upload,
  User,
  ShieldCheck,
  Check,
  Bell
} from 'lucide-react';

export default function DashboardLayout({
  user,
  role = 'farmer',
  tabs = [],
  activeTab,
  onSelectTab,
  language = 'en',
  onLanguageChange,
  onLogout,
  onSwitchRole,
  onOpenVoice,
  onNavigateMarkets,
  onUpdateUser,
  headerAction = null,
  t,
  children
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobile, setIsMobile] = useState(false);

  // Settings Modal State
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileLocation, setProfileLocation] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('');
  const [profileLang, setProfileLang] = useState(language);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [priceAlerts, setPriceAlerts] = useState(true);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfilePhone(user.phone || '');
      setProfileLocation(user.village_or_city || '');
      setProfileAvatar(user.avatar || '');
      setProfileLang(user.preferred_language || language || 'en');
    }
  }, [user, showSettingsModal]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) {
        setIsSidebarOpen(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(prev => !prev);
  };

  const handleTabClick = (tabKey) => {
    onSelectTab(tabKey);
    if (isMobile) {
      setIsSidebarOpen(false);
    }
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Image size should be less than 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileAvatar(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    if (!profileName.trim()) {
      alert("Name cannot be empty");
      return;
    }
    const updatedUser = {
      ...user,
      name: profileName.trim(),
      phone: profilePhone.trim(),
      village_or_city: profileLocation.trim(),
      avatar: profileAvatar,
      preferred_language: profileLang
    };

    try {
      localStorage.setItem('agromitra_user', JSON.stringify(updatedUser));
    } catch (err) {
      console.error("Failed to save profile to localStorage", err);
    }

    if (onUpdateUser) {
      onUpdateUser(updatedUser);
    }

    if (onLanguageChange && profileLang !== language) {
      onLanguageChange(profileLang);
    }

    setShowSettingsModal(false);
    alert("Profile settings updated successfully!");
  };

  const roleLabels = {
    farmer: t?.roles?.farmer || 'Farmer',
    buyer: t?.roles?.buyer || 'Buyer / Enterprise',
    transporter: t?.roles?.transporter || 'Transporter / Carrier',
    admin: t?.roles?.admin || 'Admin'
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', position: 'relative', overflowX: 'hidden' }}>
      
      {/* ========================================================================= */}
      {/* 1. MOBILE BACKDROP OVERLAY (when sidebar is open on mobile screens)       */}
      {/* ========================================================================= */}
      {isMobile && isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(3px)',
            zIndex: 998,
            transition: 'opacity 0.3s ease'
          }}
        />
      )}

      {/* ========================================================================= */}
      {/* 2. DOCKED SMALL MENU TAB ON LEFT (Visible when sidebar is closed on desktop) */}
      {/* ========================================================================= */}
      {!isSidebarOpen && !isMobile && (
        <button
          onClick={toggleSidebar}
          title="Open Menu (☰)"
          style={{
            position: 'fixed',
            top: '76px',
            left: 0,
            zIndex: 997,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'linear-gradient(135deg, #0e3b2e 0%, #164e33 100%)',
            color: '#ffffff',
            border: 'none',
            borderTopRightRadius: '12px',
            borderBottomRightRadius: '12px',
            padding: '10px 14px 10px 10px',
            boxShadow: '0 4px 14px rgba(14, 59, 46, 0.35)',
            cursor: 'pointer',
            fontSize: '0.82rem',
            fontWeight: 700,
            letterSpacing: '0.3px',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateX(3px)';
            e.currentTarget.style.background = '#14532d';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateX(0)';
            e.currentTarget.style.background = 'linear-gradient(135deg, #0e3b2e 0%, #164e33 100%)';
          }}
        >
          <Menu size={18} color="#86efac" />
          <span>Menu</span>
        </button>
      )}

      {/* ========================================================================= */}
      {/* 3. LEFT SIDEBAR (Collapsible / Mobile Drawer)                             */}
      {/* ========================================================================= */}
      <aside
        className="no-scrollbar"
        style={{
          width: isSidebarOpen ? (isMobile ? 'min(300px, 84vw)' : '275px') : '0px',
          minWidth: isSidebarOpen ? (isMobile ? 'min(300px, 84vw)' : '275px') : '0px',
          maxWidth: isSidebarOpen ? (isMobile ? '320px' : '285px') : '0px',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          background: 'linear-gradient(180deg, #0e3828 0%, #0d2f21 50%, #082117 100%)',
          color: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflow: 'hidden',
          overflowX: 'hidden',
          zIndex: 999,
          position: isMobile ? 'fixed' : 'sticky',
          top: 0,
          left: 0,
          height: '100vh',
          boxShadow: isSidebarOpen ? '4px 0 24px rgba(0, 0, 0, 0.25)' : 'none',
          borderRight: isSidebarOpen ? '1px solid rgba(255, 255, 255, 0.08)' : 'none'
        }}
      >
        {/* Upper section: Brand Header + Nav Items */}
        <div 
          className="no-scrollbar"
          style={{ 
            padding: isSidebarOpen ? '16px 12px 10px 12px' : '0', 
            opacity: isSidebarOpen ? 1 : 0, 
            transition: 'opacity 0.2s ease', 
            overflowY: 'auto',
            overflowX: 'hidden',
            flex: 1,
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}
        >
          
          {/* Brand Header - ONLY ONE close button on mobile, NO duplicate button on desktop */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            marginBottom: '20px',
            paddingBottom: '12px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img 
                src="/agromitrax-emblem.png" 
                alt="AgroMitraX" 
                style={{ 
                  width: '36px', 
                  height: '36px', 
                  borderRadius: '50%', 
                  objectFit: 'cover',
                  border: '2px solid #86efac',
                  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.3)'
                }} 
              />
              <div>
                <div style={{ fontSize: '1.18rem', fontWeight: 900, color: '#ffffff', letterSpacing: '-0.02em', lineHeight: 1 }}>
                  Agro<span style={{ color: '#fb923c' }}>Mitra</span><span style={{ color: '#60a5fa' }}>X</span>
                </div>
                <div style={{ fontSize: '0.62rem', color: '#86efac', fontWeight: 600, letterSpacing: '0.4px', marginTop: '3px' }}>
                  Smart Insights for Better Farming
                </div>
              </div>
            </div>

            {/* Close button shown ONLY on mobile drawer */}
            {isMobile && (
              <button
                onClick={toggleSidebar}
                title="Close Menu (✕)"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#86efac',
                  padding: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* Navigation Menu List */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '5px', overflowX: 'hidden' }}>
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;

              return (
                <button
                  key={tab.key}
                  onClick={() => handleTabClick(tab.key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    maxWidth: '100%',
                    boxSizing: 'border-box',
                    padding: '9px 12px',
                    borderRadius: '12px',
                    border: 'none',
                    background: isActive 
                      ? 'linear-gradient(90deg, #1b533a 0%, #164630 100%)' 
                      : 'transparent',
                    color: isActive ? '#ffffff' : '#cbd5e1',
                    fontSize: '0.86rem',
                    fontWeight: isActive ? 700 : 500,
                    cursor: 'pointer',
                    transition: 'all 0.18s ease',
                    boxShadow: isActive ? '0 2px 10px rgba(0, 0, 0, 0.2), inset 0 0 0 1px rgba(134, 239, 172, 0.25)' : 'none',
                    textAlign: 'left',
                    overflow: 'hidden'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                      e.currentTarget.style.color = '#ffffff';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#cbd5e1';
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0, overflow: 'hidden' }}>
                    {tab.icon && (
                      <span style={{ 
                        color: isActive ? '#86efac' : '#94a3b8',
                        display: 'flex', 
                        alignItems: 'center',
                        flexShrink: 0
                      }}>
                        {React.isValidElement(tab.icon) ? (
                          tab.icon
                        ) : typeof tab.icon === 'string' ? (
                          <span style={{ fontSize: '1.05rem', lineHeight: 1 }}>{tab.icon}</span>
                        ) : (
                          React.createElement(tab.icon, { size: 18 })
                        )}
                      </span>
                    )}
                    {tab.emoji && !tab.icon && (
                      <span style={{ fontSize: '1.05rem', flexShrink: 0 }}>{tab.emoji}</span>
                    )}
                    <span style={{ 
                      whiteSpace: 'nowrap', 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis',
                      flex: 1,
                      minWidth: 0,
                      fontSize: '0.86rem'
                    }}>
                      {tab.label}
                    </span>
                  </div>

                  {tab.badge !== undefined && tab.badge !== null && tab.badge > 0 && (
                    <span style={{
                      background: isActive ? '#16a34a' : 'rgba(255, 255, 255, 0.15)',
                      color: '#ffffff',
                      padding: '1px 7px',
                      borderRadius: '10px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      marginLeft: '6px',
                      flexShrink: 0
                    }}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Profile Card Footer at Bottom - CLICKABLE FOR SETTINGS */}
        <div style={{ 
          padding: isSidebarOpen ? '14px' : '0', 
          opacity: isSidebarOpen ? 1 : 0, 
          transition: 'opacity 0.2s ease',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(0, 0, 0, 0.18)'
        }}>
          <div 
            onClick={() => setShowSettingsModal(true)}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              borderRadius: '12px',
              padding: '10px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'}
            title="Click to edit profile, name, photo and settings ⚙️"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {user?.avatar ? (
                <img 
                  src={user.avatar} 
                  alt={user.name || 'User'} 
                  style={{ 
                    width: '38px', 
                    height: '38px', 
                    borderRadius: '50%', 
                    objectFit: 'cover',
                    border: '2px solid #86efac',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.25)'
                  }} 
                />
              ) : (
                <div style={{ 
                  width: '38px', 
                  height: '38px', 
                  borderRadius: '50%', 
                  background: '#16a34a', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: '0.92rem',
                  border: '2px solid #86efac',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.25)'
                }}>
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
              <div>
                <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#ffffff', lineHeight: 1.1 }}>
                  {user?.name || 'Ramesh Patil'}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#86efac', fontWeight: 600, marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>{roleLabels[user?.role || role] || 'Farmer'}</span>
                  <span style={{ fontSize: '0.66rem', opacity: 0.85, color: '#bbf7d0' }}>• Settings ⚙️</span>
                </div>
              </div>
            </div>
            <ChevronRight size={16} color="#86efac" />
          </div>

          <div style={{ 
            fontSize: '0.66rem', 
            color: '#86efac', 
            textAlign: 'center', 
            marginTop: '8px', 
            fontWeight: 600,
            fontStyle: 'italic'
          }}>
            "Together for Greener Tomorrow" 🌱
          </div>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 4. MAIN CONTENT AREA (Responsive Top Bar + Active Tab View)               */}
      {/* ========================================================================= */}
      <div style={{ 
        flex: 1, 
        minWidth: 0, 
        display: 'flex', 
        flexDirection: 'column', 
        minHeight: '100vh',
        background: '#f8fafc',
        width: '100%',
        overflowX: 'hidden'
      }}>
        
        {/* Top Header Bar - Single Menu button, responsive for mobile & desktop */}
        <header style={{
          height: isMobile ? '56px' : '64px',
          background: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          position: 'sticky',
          top: 0,
          zIndex: 90,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: isMobile ? '0 12px' : '0 20px',
          gap: isMobile ? '8px' : '14px',
          boxSizing: 'border-box',
          width: '100%'
        }}>
          
          {/* Left: ONE Menu button + Search Input */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, maxWidth: isMobile ? '100%' : '520px' }}>
            <button
              onClick={toggleSidebar}
              title={isSidebarOpen ? "Collapse Menu (☰)" : "Open Menu (☰)"}
              style={{
                background: '#f1f5f9',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                padding: isMobile ? '7px' : '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#166534',
                flexShrink: 0
              }}
            >
              <Menu size={isMobile ? 18 : 19} />
            </button>

            {/* Quick Search - Compact on mobile */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              background: '#f1f5f9',
              borderRadius: '24px',
              padding: isMobile ? '6px 12px' : '8px 16px',
              width: '100%',
              border: '1px solid transparent'
            }}>
              <Search size={15} color="#94a3b8" style={{ marginRight: '6px', flexShrink: 0 }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isMobile ? "Search crops, prices..." : (t?.common?.searchPlaceholder || "Search crops, weather updates, soil quality, news etc...")}
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  fontSize: isMobile ? '0.78rem' : '0.84rem',
                  color: '#1e293b',
                  width: '100%'
                }}
              />
            </div>
          </div>

          {/* Right Actions: Markets, Voice AI, Language, User Settings pill, Logout */}
          <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '10px', flexShrink: 0 }}>
            
            {/* Market Directory Quick Link */}
            {onNavigateMarkets && (
              <button
                onClick={onNavigateMarkets}
                className="btn btn-secondary"
                style={{
                  padding: isMobile ? '6px 8px' : '7px 12px',
                  fontSize: '0.78rem',
                  borderRadius: '8px',
                  borderColor: '#cbd5e1',
                  color: '#0f172a',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
                title={t?.nav?.marketDirectory || "Maharashtra APMC Markets"}
              >
                <Store size={14} color="#2563eb" />
                <span style={{ fontWeight: 700, display: isMobile ? 'none' : 'inline' }}>
                  {t?.nav?.marketDirectory || "Markets"}
                </span>
              </button>
            )}

            {/* Voice Assistant Pill */}
            {onOpenVoice && (
              <button
                onClick={onOpenVoice}
                style={{
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  color: '#15803d',
                  padding: isMobile ? '6px 8px' : '7px 12px',
                  borderRadius: '8px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer'
                }}
                title="AgroMitra Voice Assistant"
              >
                <Mic size={14} color="#16a34a" />
                <span style={{ display: isMobile ? 'none' : 'inline' }}>Voice AI</span>
              </button>
            )}

            {/* Language Selector */}
            {onLanguageChange && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                background: '#ffffff',
                borderRadius: '8px',
                padding: '3px 6px',
                border: '1px solid #cbd5e1'
              }}>
                <Globe size={13} color="#64748b" style={{ marginRight: '3px' }} />
                <select
                  value={language}
                  onChange={(e) => onLanguageChange(e.target.value)}
                  style={{
                    background: 'transparent',
                    color: '#0f172a',
                    border: 'none',
                    outline: 'none',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  <option value="en">EN</option>
                  <option value="hi">हिंदी</option>
                  <option value="mr">मराठी</option>
                </select>
              </div>
            )}

            {/* Logged in User Badge - Clicking opens Settings */}
            {user && (
              <div 
                onClick={() => setShowSettingsModal(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  padding: isMobile ? '4px 6px' : '4px 9px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'background 0.15s ease'
                }}
                title="Account Settings"
                onMouseEnter={(e) => e.currentTarget.style.background = '#dcfce7'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#f0fdf4'}
              >
                {user.avatar ? (
                  <img 
                    src={user.avatar} 
                    alt={user.name} 
                    style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover' }} 
                  />
                ) : (
                  <div style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    background: '#16a34a',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.7rem',
                    fontWeight: 800
                  }}>
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#166534', display: isMobile ? 'none' : 'inline' }}>
                  {user.name ? user.name.split(' ')[0] : 'User'}
                </span>
                <span style={{ 
                  fontSize: '0.68rem', 
                  fontWeight: 700, 
                  background: '#16a34a', 
                  color: '#ffffff', 
                  padding: '1px 5px', 
                  borderRadius: '6px',
                  textTransform: 'capitalize' 
                }}>
                  {roleLabels[user.role] || user.role}
                </span>
              </div>
            )}

            {/* Logout Button */}
            {onLogout && (
              <button
                onClick={onLogout}
                style={{
                  background: '#ffffff',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: isMobile ? '6px 7px' : '6px 9px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#64748b'
                }}
                title={t?.nav?.logout || "Sign out"}
              >
                <LogOut size={14} />
              </button>
            )}
          </div>
        </header>

        {/* Dashboard Tab Content - Responsive padding */}
        <main style={{ 
          flex: 1, 
          padding: isMobile ? '12px 10px' : '20px', 
          maxWidth: '1440px', 
          width: '100%', 
          margin: '0 auto', 
          boxSizing: 'border-box' 
        }}>
          {children}
        </main>
      </div>

      {/* ========================================================================= */}
      {/* 5. USER PROFILE & SETTINGS MODAL                                          */}
      {/* ========================================================================= */}
      {showSettingsModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            maxWidth: '480px',
            width: '100%',
            maxHeight: '92vh',
            overflowY: 'auto',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.1)',
            border: '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column'
          }}>
            
            {/* Modal Header */}
            <div style={{
              padding: '18px 20px',
              borderBottom: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ background: '#f0fdf4', padding: '6px', borderRadius: '8px', color: '#16a34a' }}>
                  <Settings size={20} />
                </div>
                <div>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                    Profile & Account Settings
                  </h2>
                  <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '1px' }}>
                    Update your display name, photo, and preferences
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowSettingsModal(false)}
                style={{
                  background: '#f1f5f9',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '6px',
                  cursor: 'pointer',
                  color: '#64748b'
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveSettings} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Photo Upload Section */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '16px', 
                background: '#f8fafc', 
                padding: '14px', 
                borderRadius: '12px',
                border: '1px solid #e2e8f0'
              }}>
                <div style={{ position: 'relative' }}>
                  {profileAvatar ? (
                    <img
                      src={profileAvatar}
                      alt="Avatar Preview"
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '3px solid #16a34a',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '50%',
                      background: '#16a34a',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.6rem',
                      fontWeight: 800,
                      border: '3px solid #86efac'
                    }}>
                      {profileName ? profileName.charAt(0).toUpperCase() : 'U'}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      position: 'absolute',
                      bottom: '-2px',
                      right: '-2px',
                      background: '#0f172a',
                      color: '#ffffff',
                      border: '2px solid #ffffff',
                      borderRadius: '50%',
                      width: '24px',
                      height: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                    title="Upload Photo"
                  >
                    <Camera size={13} />
                  </button>
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>
                    Profile Photo
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '2px' }}>
                    JPG, PNG or WEBP (Max 2MB)
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="btn btn-secondary"
                      style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '6px', gap: '4px' }}
                    >
                      <Upload size={12} />
                      <span>Choose Photo</span>
                    </button>
                    {profileAvatar && (
                      <button
                        type="button"
                        onClick={() => setProfileAvatar('')}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#ef4444',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: '4px 6px'
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    style={{ display: 'none' }}
                  />
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '6px', display: 'block' }}>
                  Full Name / Enterprise Name *
                </label>
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="form-input"
                  placeholder="e.g. Ramesh Patil"
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>

              {/* Mobile Number */}
              <div>
                <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '6px', display: 'block' }}>
                  Mobile / WhatsApp Number
                </label>
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="form-input"
                  placeholder="+91 98765 43210"
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>

              {/* Location (City / District) */}
              <div>
                <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '6px', display: 'block' }}>
                  Village / City & District
                </label>
                <input
                  type="text"
                  value={profileLocation}
                  onChange={(e) => setProfileLocation(e.target.value)}
                  className="form-input"
                  placeholder="e.g. Baramati, Pune"
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>

              {/* Preferred Language */}
              <div>
                <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '6px', display: 'block' }}>
                  Preferred Platform Language
                </label>
                <select
                  value={profileLang}
                  onChange={(e) => setProfileLang(e.target.value)}
                  className="form-input"
                  style={{ width: '100%', boxSizing: 'border-box' }}
                >
                  <option value="en">English (US)</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="mr">मराठी (Marathi)</option>
                </select>
              </div>

              {/* Notification & Alert Preferences */}
              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>
                  Alert & Communication Preferences
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', color: '#475569', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={priceAlerts}
                    onChange={(e) => setPriceAlerts(e.target.checked)}
                    style={{ accentColor: '#16a34a' }}
                  />
                  <span>Receive Daily Mandi Rate AI Forecasts on WhatsApp</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', color: '#475569', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={smsAlerts}
                    onChange={(e) => setSmsAlerts(e.target.checked)}
                    style={{ accentColor: '#16a34a' }}
                  />
                  <span>Instant SMS for Escrow Payments & Order Milestones</span>
                </label>
              </div>

              {/* Form Actions */}
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setShowSettingsModal(false)}
                  className="btn btn-secondary"
                  style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ padding: '8px 20px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Check size={16} />
                  <span>Save Changes</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
