import React from 'react';
import { 
  TrendingUp, ShieldCheck, Truck, ArrowRight, Mic, CheckCircle, 
  MapPin, DollarSign, BarChart3, Users, Building2, ChevronRight, Lock, Sparkles
} from 'lucide-react';

export default function LandingPage({ onOpenAuth, onOpenVoice, language, t }) {
  const liveMandiRates = [
    { 
      crop: language === 'mr' ? 'टोमॅटो (Tomato)' : (language === 'hi' ? 'टमाटर (Tomato)' : 'Tomato (टोमॅटो)'), 
      mandi: language === 'mr' ? 'मुंबई एपीएमसी (वाशी)' : (language === 'hi' ? 'मुंबई एपीएमसी (वाशी)' : 'Mumbai APMC (Vashi)'), 
      modal: '₹32/kg', 
      minMax: '₹27–₹34', 
      trend: '▲ +8%' 
    },
    { 
      crop: language === 'mr' ? 'कांदा (Onion)' : (language === 'hi' ? 'प्याज (Onion)' : 'Onion (कांदा)'), 
      mandi: language === 'mr' ? 'लासलगाव बाजार समिती' : (language === 'hi' ? 'लासलगांव मंडी' : 'Lasalgaon Mandi'), 
      modal: '₹22/kg', 
      minMax: '₹18–₹24', 
      trend: '▲ +5%' 
    },
    { 
      crop: language === 'mr' ? 'टोमॅटो (Tomato)' : (language === 'hi' ? 'टमाटर (Tomato)' : 'Tomato (टमाटर)'), 
      mandi: language === 'mr' ? 'पुणे एपीएमसी (गुलटेकडी)' : (language === 'hi' ? 'पुणे एपीएमसी' : 'Pune APMC'), 
      modal: '₹28/kg', 
      minMax: '₹25–₹30', 
      trend: '▲ +4%' 
    },
    { 
      crop: language === 'mr' ? 'बटाटा (Potato)' : (language === 'hi' ? 'आलू (Potato)' : 'Potato (बटाटा)'), 
      mandi: language === 'mr' ? 'पुणे एपीएमसी' : (language === 'hi' ? 'पुणे एपीएमसी' : 'Pune APMC'), 
      modal: '₹19/kg', 
      minMax: '₹16–₹21', 
      trend: '■ Steady' 
    }
  ];

  return (
    <div style={{ width: '100%', overflowX: 'hidden' }}>
      
      {/* 1. Hero Section */}
      <section style={{ 
        background: 'radial-gradient(circle at top, #f0fdf4 0%, #f8fafc 80%)', 
        padding: '36px 16px 48px', 
        borderBottom: '1px solid #e2e8f0', 
        textAlign: 'center',
        width: '100%',
        boxSizing: 'border-box'
      }}>
        <div style={{ maxWidth: '820px', margin: '0 auto' }}>

          <h1 style={{ 
            fontSize: 'clamp(1.5rem, 5vw, 2.7rem)', 
            lineHeight: 1.25, 
            color: '#0f172a', 
            fontWeight: 800, 
            marginBottom: '16px' 
          }}>
            {t?.landing?.heroTitle || "Direct Market Linkage & AI Price Discovery for"}{' '}
            <span style={{ color: '#16a34a' }}>
              {t?.landing?.heroTitleHighlight || "Indian Agriculture"}
            </span>
          </h1>

          <p style={{ 
            fontSize: 'clamp(0.88rem, 2.5vw, 1.05rem)', 
            color: '#475569', 
            lineHeight: 1.6, 
            maxWidth: '680px', 
            margin: '0 auto 26px' 
          }}>
            {t?.landing?.heroSubtitle || "Real-time APMC mandi rates, AI price predictions, verified direct institutional buyers, transparent escrow payments, and integrated rural logistics."}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '360px', margin: '0 auto' }}>
            <button 
              onClick={() => onOpenAuth('register')} 
              className="btn btn-primary"
              style={{ padding: '12px 20px', fontSize: '0.95rem', borderRadius: '10px', width: '100%' }}
            >
              <span>{t?.landing?.getStartedFarmer || "Get Started as Farmer"}</span>
              <ArrowRight size={16} />
            </button>
            <button 
              onClick={onOpenVoice} 
              className="btn btn-secondary"
              style={{ padding: '12px 20px', fontSize: '0.92rem', borderRadius: '10px', borderColor: '#bbf7d0', color: '#15803d', background: '#ffffff', width: '100%' }}
            >
              <Mic size={16} color="#16a34a" />
              <span>{t?.landing?.askVoiceBtn || "Ask AgroMitra Voice"}</span>
            </button>
          </div>

          {/* Trust Highlights */}
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '16px', marginTop: '26px', color: '#64748b', fontSize: '0.82rem', fontWeight: 600 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <CheckCircle size={15} color="#16a34a" /> {t?.landing?.trustApmc || "APMC Benchmark"}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <CheckCircle size={15} color="#16a34a" /> {t?.landing?.trustEscrow || "Escrow Safe"}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <CheckCircle size={15} color="#16a34a" /> {t?.landing?.trustOffline || "Offline-Ready"}
            </div>
          </div>

        </div>
      </section>

      {/* 2. Live Mandi Ticker Bar */}
      <section style={{ background: '#ffffff', borderBottom: '1px solid #e2e8f0', padding: '18px 16px', width: '100%', boxSizing: 'border-box' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.85rem', color: '#0f172a' }}>
              <TrendingUp size={16} color="#16a34a" />
              <span>{t?.landing?.liveMandiTitle || "Today's APMC Mandi Rates"}</span>
            </div>
            <span className="badge badge-green" style={{ fontSize: '0.68rem' }}>{t?.landing?.liveBadge || "Live Feeds"}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            {liveMandiRates.map((m, idx) => (
              <div key={idx} className="card" style={{ padding: '12px 14px', background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0f172a' }}>{m.crop}</div>
                    <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{m.mandi}</div>
                  </div>
                  <span className="badge badge-green" style={{ fontSize: '0.68rem', padding: '2px 6px' }}>{m.trend}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                  <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#16a34a' }}>{m.modal}</span>
                  <span style={{ fontSize: '0.74rem', color: '#64748b' }}>Range: {m.minMax}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Four Core Solution Pillars */}
      <section style={{ padding: '44px 16px', background: '#f8fafc', width: '100%', boxSizing: 'border-box' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '6px' }}>
              {t?.landing?.featuresTitle || "Transforming the Agricultural Supply Chain"}
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.88rem', maxWidth: '600px', margin: '0 auto' }}>
              {t?.landing?.featuresSubtitle || "Empowering farmers with transparent pricing, guaranteed payments, and connected logistics."}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
            
            <div className="card" style={{ padding: '22px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <TrendingUp size={22} color="#16a34a" />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '8px' }}>
                {t?.landing?.feature1Title || "AI Price & Profit Discovery"}
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.84rem', lineHeight: 1.55 }}>
                {t?.landing?.feature1Desc || "Calculates net profits across multiple mandis after deducting dynamic transport costs to recommend the most profitable selling point."}
              </p>
            </div>

            <div className="card" style={{ padding: '22px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <Sparkles size={22} color="#2563eb" />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '8px' }}>
                {t?.landing?.feature2Title || "AI Quality Grading"}
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.84rem', lineHeight: 1.55 }}>
                {t?.landing?.feature2Desc || "Instant camera-based optical assessment estimates crop grade and shelf-life, giving farmers bargaining power against unfair deductions."}
              </p>
            </div>

            <div className="card" style={{ padding: '22px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <Truck size={22} color="#d97706" />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '8px' }}>
                {t?.landing?.feature4Title || "Rural Smart Logistics"}
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.84rem', lineHeight: 1.55 }}>
                {t?.landing?.feature4Desc || "Directly matches farm lots with local transporters for freight pooling, vehicle tracking, and scheduled pickups."}
              </p>
            </div>

            <div className="card" style={{ padding: '22px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#f3e8ff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <Lock size={22} color="#9333ea" />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '8px' }}>
                {t?.landing?.feature3Title || "Guaranteed Escrow Settlement"}
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.84rem', lineHeight: 1.55 }}>
                {t?.landing?.feature3Desc || "Buyers deposit funds upfront into secure escrow. Money is released automatically upon OTP-verified delivery."}
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 4. Portal Selector Cards */}
      <section style={{ padding: '40px 16px', background: '#ffffff', borderTop: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '4px' }}>
              {language === 'mr' ? 'प्लॅटफॉर्म पोर्टल निवडा' : (language === 'hi' ? 'पोर्टल चुनें' : 'Enter Platform Portals')}
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.85rem' }}>
              {language === 'mr' ? 'कोणत्याही भूमिकेतून थेट प्रवेश करा' : (language === 'hi' ? 'किसी भी भूमिका में तुरंत प्रवेश करें' : 'Sign in or test any role')}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            
            <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>👨‍🌾</div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>{t?.roles?.farmer || 'Farmer App'}</h3>
              <p style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '14px' }}>
                {language === 'mr' ? 'पिके, बाजार भाव, एआय स्कॅन आणि खरेदीदार ऑफर्स.' : (language === 'hi' ? 'फसलें, मंडी भाव, एआई स्कैन और खरीदार प्रस्ताव।' : 'Crops, Mandi rates, AI scan & buyer offers.')}
              </p>
              <button onClick={() => onOpenAuth('login')} className="btn btn-outline-primary" style={{ width: '100%', fontSize: '0.82rem' }}>
                {t?.nav?.login || 'Sign In'}
              </button>
            </div>

            <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🏭</div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>{t?.roles?.buyer || 'Buyer Portal'}</h3>
              <p style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '14px' }}>
                {language === 'mr' ? 'मागणी नोंदवा, शेतकरी जोडा, सुरक्षित एस्क्रो व्यवहार.' : (language === 'hi' ? 'मांग दर्ज करें, किसान जोड़ें, सुरक्षित एस्क्रो व्यापार।' : 'Post demand, match farmers, escrow trades.')}
              </p>
              <button onClick={() => onOpenAuth('login')} className="btn btn-outline-primary" style={{ width: '100%', fontSize: '0.82rem' }}>
                {t?.nav?.login || 'Sign In'}
              </button>
            </div>

            <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🚚</div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>{t?.roles?.transporter || 'Logistics Hub'}</h3>
              <p style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '14px' }}>
                {language === 'mr' ? 'शेतातून माल वाहतूक भाडे आणि जीपीएस ट्रॅकिंग.' : (language === 'hi' ? 'खेत से माल ढुलाई और जीपीएस ट्रैकिंग।' : 'Farm pickup load board & GPS milestones.')}
              </p>
              <button onClick={() => onOpenAuth('login')} className="btn btn-outline-primary" style={{ width: '100%', fontSize: '0.82rem' }}>
                {t?.nav?.login || 'Sign In'}
              </button>
            </div>

            <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>👨‍💼</div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>{t?.roles?.admin || 'Admin Console'}</h3>
              <p style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '14px' }}>
                {language === 'mr' ? 'केवायसी मंजुरी, बाजार भाव नियंत्रण व तक्रार निवारण.' : (language === 'hi' ? 'केवाईसी सत्यापन, मंडी भाव प्रबंधन व विवाद नियंत्रण।' : 'KYC verify, mandi rates & dispute control.')}
              </p>
              <button onClick={() => onOpenAuth('login')} className="btn btn-outline-primary" style={{ width: '100%', fontSize: '0.82rem' }}>
                {t?.nav?.login || 'Sign In'}
              </button>
            </div>

          </div>

        </div>
      </section>

    </div>
  );
}
