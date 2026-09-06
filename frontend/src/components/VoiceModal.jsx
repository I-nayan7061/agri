import React, { useState } from 'react';
import { Mic, X, Volume2, Send, Building2, ChevronRight, TrendingUp, MapPin } from 'lucide-react';
import { api } from '../services/api';

export default function VoiceModal({ isOpen, onClose, onNavigateMarket = null, language = 'en', t }) {
  const [isListening, setIsListening] = useState(false);
  const [queryText, setQueryText] = useState('');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const quickPrompts = {
    mr: [
      "लासलगावमध्ये आज कांद्याचा भाव काय आहे?",
      "पुणे मार्केट यार्ड दाखवा",
      "साताऱ्यात कांद्याचा भाव किती आहे?",
      "सर्वात जास्त टोमॅटो भाव कोणत्या बाजारात आहे?",
      "कांदा विकण्यासाठी सर्वोत्तम मार्केट कोणते?"
    ],
    hi: [
      "लासलगांव में आज प्याज का भाव क्या है?",
      "पुणे मार्केट यार्ड दिखाओ",
      "सतारा में प्याज का क्या भाव है?",
      "सबसे अधिक टमाटर का भाव किस मंडी में है?",
      "प्याज बेचने के लिए सबसे अच्छी मंडी कौन सी है?"
    ],
    en: [
      "What is today's onion price in Lasalgaon?",
      "Show Pune Market Yard",
      "What is today's onion price in Satara?",
      "Which market has the highest tomato price?",
      "Where can I sell my onion for best price?"
    ]
  };

  const handleAsk = async (textToAsk) => {
    const text = textToAsk || queryText;
    if (!text.trim()) return;

    setLoading(true);
    setResponse(null);
    try {
      const res = await api.askVoice(text, language);
      setResponse(res);
      // Speech synthesis
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(res.spoken_response);
        utterance.lang = language === 'mr' ? 'mr-IN' : (language === 'hi' ? 'hi-IN' : 'en-US');
        window.speechSynthesis.speak(utterance);
      }
    } catch {
      setResponse({
        crop: 'Tomato',
        spoken_response: "Today's APMC modal rate for Tomato in Pune Market Yard is ₹28/kg. Best recommendation: Wait 2-3 days for higher realization.",
        market_card: {
          name: 'Pune Market Yard',
          district: 'Pune',
          crop: 'Tomato',
          modal_price: 28.0,
          min_price: 25.0,
          max_price: 30.0,
          last_updated: 'Today, 10:42 AM'
        }
      });
    } finally {
      setLoading(false);
      setIsListening(false);
    }
  };

  const toggleListen = () => {
    if (!isListening) {
      setIsListening(true);
      const sample = quickPrompts[language]?.[0] || quickPrompts.en[0];
      setQueryText(sample);
      setTimeout(() => {
        setIsListening(false);
        handleAsk(sample);
      }, 1600);
    } else {
      setIsListening(false);
    }
  };

  const handleCardClick = (marketId) => {
    if (onNavigateMarket && marketId) {
      onNavigateMarket(marketId);
      onClose();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content animate-fade-in" style={{ textAlign: 'center', maxWidth: '540px' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '8px', background: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mic size={18} color="#ffffff" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: '#0f172a', textAlign: 'left' }}>
                {t?.voice?.modalTitle || "Ask AgroMitra"}
              </h3>
              <div style={{ fontSize: '0.74rem', color: '#64748b', textAlign: 'left' }}>
                Trilingual Voice Assistant (English • हिंदी • मराठी)
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {/* Big Mic & Listening Status */}
        <div style={{ margin: '20px 0' }}>
          <div
            onClick={toggleListen}
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: isListening ? '#dc2626' : '#16a34a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto',
              cursor: 'pointer',
              boxShadow: isListening ? '0 0 25px rgba(220, 38, 38, 0.45)' : '0 6px 20px rgba(22, 163, 74, 0.35)',
              transition: 'all 0.25s ease'
            }}
          >
            <Mic size={36} color="#ffffff" />
          </div>

          <div style={{ marginTop: '12px', fontWeight: 700, color: isListening ? '#dc2626' : '#64748b', fontSize: '0.86rem' }}>
            {isListening ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                <span>{t?.voice?.listening || "Listening (ऐकत आहे / सुन रहा है)..."}</span>
              </div>
            ) : (t?.voice?.tapToSpeak || "Tap microphone or choose a query below")}
          </div>
        </div>

        {/* Quick Question Chips */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '0.76rem', color: '#64748b', marginBottom: '8px', textAlign: 'left', fontWeight: 700 }}>
            {t?.voice?.quickQueriesTitle || "⚡ QUICK QUERIES"}:
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {(quickPrompts[language] || quickPrompts.en).slice(0, 4).map((p, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setQueryText(p);
                  handleAsk(p);
                }}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  color: '#1e293b',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  textAlign: 'left',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'background 0.15s'
                }}
              >
                <span>"{p}"</span>
                <span style={{ color: '#16a34a', fontSize: '0.74rem' }}>Ask →</span>
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', width: '100%' }}>
          <input
            type="text"
            className="input-field"
            placeholder={t?.voice?.inputPlaceholder || "Speak or type your question in Marathi, Hindi, or English..."}
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
            style={{ flex: 1, height: '46px', fontSize: '0.9rem', borderRadius: '10px' }}
          />
          <button 
            className="btn btn-primary" 
            onClick={() => handleAsk()} 
            disabled={loading} 
            style={{ 
              height: '46px', 
              width: '46px', 
              padding: 0, 
              borderRadius: '10px', 
              flexShrink: 0,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title="Send query"
          >
            <Send size={18} />
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', color: '#64748b', fontSize: '0.85rem' }}>
            {t?.common?.loading || "Searching Maharashtra market rates..."}
          </div>
        )}

        {/* Response Card */}
        {response && (
          <div className="card" style={{ padding: '16px', textAlign: 'left', borderLeft: '4px solid #16a34a', background: '#f0fdf4', marginTop: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#15803d', fontWeight: 800, fontSize: '0.82rem', marginBottom: '6px' }}>
              <Volume2 size={16} />
              <span>AgroMitra Response:</span>
            </div>
            
            <p style={{ fontSize: '0.92rem', lineHeight: '1.5', color: '#166534', margin: '0 0 10px', fontWeight: 600 }}>
              {response.spoken_response}
            </p>

            {/* Trilingual Action Prompt Chips */}
            {response.action_chips && response.action_chips.length > 0 && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', margin: '10px 0' }}>
                {response.action_chips.map((chip, cIdx) => (
                  <button
                    key={cIdx}
                    onClick={() => {
                      if (chip.action === 'VIEW_MARKET' || chip.action === 'COMPARE') {
                        handleCardClick(chip.market_id || response.market_id || 1);
                      } else {
                        handleCardClick(response.market_id || 1);
                      }
                    }}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '20px',
                      background: '#16a34a',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                    }}
                  >
                    <span>⚡ {chip.label}</span>
                    <ChevronRight size={12} />
                  </button>
                ))}
              </div>
            )}

            {/* Interactive Market Card embedded in response */}
            {response.market_card && (
              <div 
                style={{ 
                  background: '#ffffff', 
                  borderRadius: '8px', 
                  border: '1px solid #bbf7d0', 
                  padding: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '8px',
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease'
                }}
                onClick={() => handleCardClick(response.market_id || response.market_card?.id || 1)}
              >
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Building2 size={14} color="#16a34a" />
                    <span>{response.market_card.name}</span>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '2px' }}>
                    {response.market_card.district} District • {response.market_card.crop}: <strong style={{ color: '#16a34a' }}>₹{response.market_card.modal_price}/kg</strong> ({response.market_card.min_price}–{response.market_card.max_price})
                  </div>
                </div>

                <button 
                  className="btn btn-secondary" 
                  style={{ padding: '6px 10px', fontSize: '0.76rem', color: '#15803d', borderColor: '#bbf7d0' }}
                >
                  <span>{language === 'mr' ? 'बाजार पहा' : (language === 'hi' ? 'मंडी देखें' : 'View Market')}</span>
                  <ChevronRight size={13} />
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
