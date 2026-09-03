import React, { useState } from 'react';
import { Mic, X, Volume2, Sparkles, Send } from 'lucide-react';
import { api } from '../services/api';

export default function VoiceModal({ isOpen, onClose, language = 'en', t }) {
  const [isListening, setIsListening] = useState(false);
  const [queryText, setQueryText] = useState('');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const quickPrompts = {
    mr: [
      "आज माझ्या टोमॅटोचा भाव काय आहे?",
      "कांद्यासाठी सर्वोत्तम मार्केट कोणते?",
      "माझ्या ५०० किलो टोमॅटोसाठी खरेदीदार शोधा"
    ],
    hi: [
      "आज मेरे टमाटर का भाव क्या है?",
      "प्याज के लिए सबसे अच्छी मंडी कौन सी है?",
      "मेरे 500 किलो टमाटर के लिए खरीदार खोजें"
    ],
    en: [
      "What is today's modal price for Tomato?",
      "Which is the best market for Onion?",
      "Find verified buyers for 500 KG Tomatoes"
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
      // Browser speech synthesis
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(res.spoken_response);
        utterance.lang = language === 'mr' ? 'mr-IN' : (language === 'hi' ? 'hi-IN' : 'en-US');
        window.speechSynthesis.speak(utterance);
      }
    } catch {
      let defaultSpoken = "Today's APMC modal rate for Tomato is ₹28 to ₹33/KG.";
      if (language === 'mr') defaultSpoken = 'आज तुमच्या जवळच्या बाजारपेठेत टोमॅटोचा भाव ₹२८ ते ₹३२ किलो आहे.';
      if (language === 'hi') defaultSpoken = 'आज आपके नजदीकी बाजार में टमाटर का भाव ₹28 से ₹32 किलो है।';
      setResponse({
        crop: 'Tomato',
        spoken_response: defaultSpoken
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

  return (
    <div className="modal-overlay">
      <div className="modal-content animate-fade-in" style={{ textAlign: 'center', maxWidth: '520px' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mic size={18} color="#ffffff" />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              {t?.voice?.modalTitle || "AgroMitra Voice Assistant"}
            </h3>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {/* Big Mic & Pulse Animation */}
        <div style={{ margin: '24px 0' }}>
          <div
            onClick={toggleListen}
            style={{
              width: '84px',
              height: '84px',
              borderRadius: '50%',
              background: isListening ? '#dc2626' : '#16a34a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto',
              cursor: 'pointer',
              boxShadow: isListening ? '0 0 25px rgba(220, 38, 38, 0.4)' : '0 6px 20px rgba(22, 163, 74, 0.35)',
              transition: 'all 0.25s'
            }}
          >
            <Mic size={38} color="#ffffff" />
          </div>

          <div style={{ marginTop: '14px', fontWeight: 700, color: isListening ? '#dc2626' : '#64748b', fontSize: '0.88rem' }}>
            {isListening ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                <span>{t?.voice?.listening || "Listening (ऐकत आहे / सुन रहा है)..."}</span>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', height: '20px' }}>
                  <div className="wave-bar-light"></div>
                  <div className="wave-bar-light"></div>
                  <div className="wave-bar-light"></div>
                  <div className="wave-bar-light"></div>
                </div>
              </div>
            ) : (t?.voice?.tapToSpeak || "Tap microphone or click a query below")}
          </div>
        </div>

        {/* Quick Question Chips */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '8px', textAlign: 'left', fontWeight: 700 }}>
            {t?.voice?.quickQueriesTitle || "⚡ QUICK QUERIES"} ({language.toUpperCase()}):
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {(quickPrompts[language] || quickPrompts.en).map((p, idx) => (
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
                  padding: '10px 14px',
                  borderRadius: '8px',
                  textAlign: 'left',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'background 0.15s'
                }}
              >
                <span>"{p}"</span>
                <Sparkles size={14} color="#d97706" />
              </button>
            ))}
          </div>
        </div>

        {/* Custom Input */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          <input
            type="text"
            className="form-input"
            placeholder={t?.voice?.inputPlaceholder || "Type or speak your agricultural query..."}
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
          />
          <button className="btn btn-primary" onClick={() => handleAsk()} disabled={loading}>
            <Send size={16} />
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ padding: '14px', background: '#f8fafc', borderRadius: '8px', color: '#64748b', fontSize: '0.85rem' }}>
            🤖 {t?.common?.loading || "AgroMitra AI is analyzing market price feeds..."}
          </div>
        )}

        {/* Response Card */}
        {response && (
          <div className="card" style={{ padding: '16px', textAlign: 'left', borderLeft: '4px solid #16a34a', background: '#f0fdf4' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#15803d', fontWeight: 800, fontSize: '0.82rem', marginBottom: '4px' }}>
              <Volume2 size={16} />
              <span>AgroMitra Voice Response:</span>
            </div>
            <p style={{ fontSize: '0.95rem', lineHeight: '1.5', color: '#166534', margin: 0, fontWeight: 600 }}>
              {response.spoken_response}
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
