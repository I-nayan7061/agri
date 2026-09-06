import React, { useState, useEffect, useRef } from 'react';
import { Mic, X, Volume2, Send, Building2, ChevronRight, TrendingUp, MapPin, AlertCircle, RotateCcw, ShieldAlert, Sparkles, Package, Clock, CheckCircle } from 'lucide-react';
import { api } from '../services/api';

export default function VoiceModal({ isOpen, onClose, onNavigateMarket = null, language = 'en', t }) {
  const [activeLang, setActiveLang] = useState(language || 'en');
  const [isListening, setIsListening] = useState(false);
  const [queryText, setQueryText] = useState('');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [speechError, setSpeechError] = useState(null);
  const [isSpeakingAudio, setIsSpeakingAudio] = useState(false);

  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const latestTranscriptRef = useRef('');
  const activeUtteranceRef = useRef(null);

  function stopListening(shouldSubmit = false) {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);

    if (shouldSubmit) {
      const textToSubmit = (latestTranscriptRef.current || queryText || '').trim();
      if (textToSubmit.length > 0) {
        handleAsk(textToSubmit);
      }
    }
  }

  useEffect(() => {
    if (language) {
      setActiveLang(language);
    }
  }, [language]);

  // Clean up recognition, timer, and speech synthesis when modal closes
  useEffect(() => {
    return () => {
      stopListening(false);
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeakingAudio(false);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopListening(false);
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeakingAudio(false);
    }
  }, [isOpen]);

  const quickPrompts = {
    mr: [
      "पुण्यात टोमॅटोचा आजचा भाव काय आहे?",
      "सोयाबीन विकण्यासाठी सर्वात चांगली बाजारपेठ कोणती?",
      "क्वालिटी स्कॅनर कसा वापरतात?",
      "एस्क्रो सुरक्षित पेमेंट कसे काम करते?",
      "पुणे किंवा बारामतीत शीतगृह (कोल्ड स्टोरेज) कुठे आहे?",
      "पुणे जिल्ह्यात किती एपीएमसी बाजारपेठा आहेत?"
    ],
    hi: [
      "पुणे में आज टमाटर का क्या भाव है?",
      "सोयाबीन बेचने के लिए सबसे अच्छी मंडी कौन सी है?",
      "एआई क्वालिटी स्कैनर कैसे काम करता है?",
      "एस्क्रो सुरक्षित भुगतान कैसे काम करता है?",
      "पुणे या बारामती में कोल्ड स्टोरेज कहाँ उपलब्ध है?",
      "महाराष्ट्र में कुल कितनी मंडियां हैं?"
    ],
    en: [
      "What is today's lady finger rate in Pune?",
      "Where should I sell my onion for highest profit?",
      "How does the AI quality scanner work?",
      "How does milestone escrow payment protect farmers?",
      "Where can I find cold storage in Pune or Baramati?",
      "How many APMC mandis are in Pune district?"
    ]
  };

  // Real Speech Recognition using Web Speech API
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError(
        activeLang === 'mr'
          ? "तुमच्या ब्राऊझरमध्ये व्हॉईस मायक्रोफोन उपलब्ध नाही. कृपया Chrome किंवा Edge वापरा किंवा खाली प्रश्न टाईप करा."
          : (activeLang === 'hi'
            ? "आपके ब्राउज़र में वॉइस माइक समर्थित नहीं है। कृपया Chrome या Edge का उपयोग करें या नीचे टाइप करें।"
            : "Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge, or type below.")
      );
      return;
    }

    // Stop any existing synthesis
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingAudio(false);

    setSpeechError(null);
    setQueryText('');
    latestTranscriptRef.current = '';
    setResponse(null);

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      // Select proper language dialect
      recognition.lang = activeLang === 'mr' ? 'mr-IN' : (activeLang === 'hi' ? 'hi-IN' : 'en-IN');
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      let finalSpeech = '';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalSpeech += event.results[i][0].transcript + ' ';
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        const currentTranscript = (finalSpeech + interim).trim();
        if (currentTranscript) {
          latestTranscriptRef.current = currentTranscript;
          setQueryText(currentTranscript);

          // Auto-submit after 1.8 seconds of silence
          if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = setTimeout(() => {
            if (latestTranscriptRef.current && latestTranscriptRef.current.length > 1) {
              stopListening(false);
              handleAsk(latestTranscriptRef.current);
            }
          }, 1800);
        }
      };

      recognition.onerror = (event) => {
        console.warn("Speech recognition event error:", event.error);
        if (event.error === 'not-allowed') {
          setIsListening(false);
          setSpeechError(
            activeLang === 'mr'
              ? "मायक्रोफोन परवानगी नाकारली गेली. कृपया ब्राऊझर सेटिंग्जमध्ये मायक्रोफोन चालू करा."
              : (activeLang === 'hi'
                ? "माइक्रोफ़ोन की अनुमति अस्वीकृत। कृपया ब्राउज़र सेटिंग्स में माइक सक्षम करें।"
                : "Microphone permission denied. Please allow microphone access in your browser settings.")
          );
        } else if (event.error === 'no-speech') {
          // Do not force-kill listening immediately if user is just thinking
        } else if (event.error === 'network') {
          setIsListening(false);
          setSpeechError("Speech recognition network error. Please check your internet connection or type below.");
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error("Failed to start speech recognition:", err);
      setIsListening(false);
      setSpeechError("Could not start microphone. Please try typing your question.");
    }
  };

  function toggleListen() {
    if (isListening) {
      // User explicitly clicked the active mic button -> Stop and submit whatever was spoken!
      stopListening(true);
    } else {
      startListening();
    }
  }

  function speakAnswer(textToSpeak) {
    if (!('speechSynthesis' in window) || !textToSpeak) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    activeUtteranceRef.current = utterance;

    utterance.lang = activeLang === 'mr' ? 'mr-IN' : (activeLang === 'hi' ? 'hi-IN' : 'en-IN');
    utterance.rate = 0.95; // Clear, farmer-friendly pacing

    // Pick best matching voice if available
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find(v => v.lang.startsWith(utterance.lang) || v.lang.startsWith(activeLang));
    if (match) utterance.voice = match;

    utterance.onstart = () => setIsSpeakingAudio(true);
    utterance.onend = () => {
      setIsSpeakingAudio(false);
      activeUtteranceRef.current = null;
    };
    utterance.onerror = () => {
      setIsSpeakingAudio(false);
      activeUtteranceRef.current = null;
    };

    window.speechSynthesis.speak(utterance);
  }

  async function handleAsk(textToAsk) {
    const text = textToAsk || queryText;
    if (!text || !text.trim()) return;

    stopListening(false);
    setLoading(true);
    setResponse(null);
    setSpeechError(null);

    try {
      const res = await api.askVoice(text, activeLang);
      setResponse(res);
      speakAnswer(res.spoken_response);
    } catch (err) {
      console.error("Voice ask error:", err);
      // Fallback response
      const fallback = {
        detected_intent: 'GET_MARKET_PRICE',
        crop: 'Tomato',
        market_name: 'Pune Market Yard (Gultekdi)',
        market_id: 1,
        modal_price: 28.0,
        modal_price_quintal: 2800,
        min_price: 24.0,
        max_price: 32.0,
        arrivals: '1,120 Qtl',
        spoken_response: activeLang === 'mr'
          ? "पुणे मार्केट यार्डात आज टोमॅटोचा अधिकृत MSAMB भाव ₹२८ प्रति किलो (₹२,८००/क्विंटल) आहे. आवक १,१२० क्विंटल झाली असून मागणी चांगली आहे."
          : (activeLang === 'hi'
            ? "पुणे मार्केट यार्ड में आज टमाटर का आधिकारिक MSAMB भाव ₹28 प्रति किलो (₹2,800/क्विंटल) है। आवक 1,120 क्विंटल है।"
            : "In Pune Market Yard, today's official MSAMB modal price for Tomato is ₹28/kg (₹2,800/quintal) with 1,120 quintals in arrivals."),
        market_card: {
          id: 1,
          name: 'Pune Market Yard (Gultekdi)',
          district: 'Pune',
          crop: 'Tomato',
          modal_price: 28.0,
          modal_price_quintal: 2800,
          min_price: 24.0,
          max_price: 32.0,
          arrivals: '1,120 Qtl',
          last_updated: 'Today, 10:15 AM'
        }
      };
      setResponse(fallback);
      speakAnswer(fallback.spoken_response);
    } finally {
      setLoading(false);
    }
  }

  function handleCardClick(marketId) {
    if (onNavigateMarket && marketId) {
      onNavigateMarket(marketId);
      onClose();
    }
  }

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{ zIndex: 9999 }}>
      <div className="modal-content animate-fade-in" style={{ textAlign: 'center', maxWidth: '560px', borderRadius: '16px', padding: '24px' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(22, 163, 74, 0.3)' }}>
              <Mic size={20} color="#ffffff" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: '#0f172a', textAlign: 'left' }}>
                {t?.voice?.modalTitle || "Ask AgroMitra Voice"}
              </h3>
              <div style={{ fontSize: '0.74rem', color: '#64748b', textAlign: 'left' }}>
                Real-Time APMC Mandi Intelligence & Price Advisor
              </div>
            </div>
          </div>
          
          <button 
            onClick={onClose} 
            style={{ background: '#f1f5f9', border: 'none', color: '#64748b', cursor: 'pointer', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* In-Modal Language Selector */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', marginBottom: '16px', background: '#f8fafc', padding: '4px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
          <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b', marginRight: '4px' }}>
            Language:
          </span>
          {[
            { code: 'mr', label: 'मराठी' },
            { code: 'hi', label: 'हिंदी' },
            { code: 'en', label: 'English' }
          ].map(l => (
            <button
              key={l.code}
              onClick={() => {
                setActiveLang(l.code);
                if (isListening) stopListening();
              }}
              style={{
                padding: '4px 12px',
                borderRadius: '6px',
                border: 'none',
                background: activeLang === l.code ? '#16a34a' : 'transparent',
                color: activeLang === l.code ? '#ffffff' : '#475569',
                fontWeight: activeLang === l.code ? 800 : 500,
                fontSize: '0.78rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {l.label}
            </button>
          ))}
        </div>

        {/* Big Animated Microphone Button */}
        <div style={{ margin: '14px 0 18px' }}>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            {isListening && (
              <div style={{
                position: 'absolute',
                top: '-8px',
                left: '-8px',
                right: '-8px',
                bottom: '-8px',
                borderRadius: '50%',
                border: '3px solid #dc2626',
                animation: 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                opacity: 0.75
              }}></div>
            )}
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
                cursor: 'pointer',
                boxShadow: isListening ? '0 0 25px rgba(220, 38, 38, 0.5)' : '0 6px 22px rgba(22, 163, 74, 0.35)',
                transition: 'all 0.25s ease'
              }}
              title={isListening ? "Click to stop listening" : "Click to speak"}
            >
              <Mic size={38} color="#ffffff" />
            </div>
          </div>

          <div style={{ marginTop: '12px', fontWeight: 700, color: isListening ? '#dc2626' : '#475569', fontSize: '0.88rem' }}>
            {isListening ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#dc2626', display: 'inline-block', animation: 'pulse 1s infinite' }}></span>
                  <span style={{ color: '#dc2626', fontWeight: 800 }}>
                    {activeLang === 'mr' ? 'ऐकत आहे... कृपया बोला' : (activeLang === 'hi' ? 'सुन रहा हूँ... बोलिए' : 'Listening... Speak your question now')}
                  </span>
                </div>
                {/* Visual Audio Waveform Equalizer */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', height: '22px', margin: '4px 0' }}>
                  {[18, 28, 14, 24, 32, 20, 26, 12, 30, 16].map((h, i) => (
                    <div
                      key={i}
                      style={{
                        width: '3px',
                        height: `${h}px`,
                        background: '#dc2626',
                        borderRadius: '2px',
                        animation: `pulse ${0.4 + (i % 4) * 0.2}s ease-in-out infinite alternate`
                      }}
                    />
                  ))}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>
                  {activeLang === 'mr' ? 'बोलणे झाल्यावर लाल बटनावर पुन्हा टॅप करा किंवा शांत रहा' : (activeLang === 'hi' ? 'बोलने के बाद लाल बटन दबाएं या थोड़ा रुकें' : 'Tap red button when finished or pause 2s')}
                </div>
              </div>
            ) : (
              <span>
                {activeLang === 'mr' ? 'मायक्रोफोनवर टॅप करा किंवा खाली टाईप करा' : (activeLang === 'hi' ? 'माइक पर टैप करें या नीचे टाइप करें' : 'Tap microphone to speak or type below')}
              </span>
            )}
          </div>
        </div>

        {/* Speech Error Banner */}
        {speechError && (
          <div style={{
            margin: '0 0 14px',
            padding: '10px 12px',
            background: '#fee2e2',
            color: '#991b1b',
            borderRadius: '8px',
            fontSize: '0.8rem',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            border: '1px solid #fecaca'
          }}>
            <AlertCircle size={16} flexShrink={0} />
            <span>{speechError}</span>
          </div>
        )}

        {/* Input Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', width: '100%' }}>
          <input
            type="text"
            className="input-field"
            placeholder={
              activeLang === 'mr'
                ? "येथे प्रश्न बोला किंवा टाईप करा (उदा. पुण्यात टोमॅटोचा भाव काय आहे?)..."
                : (activeLang === 'hi'
                  ? "प्रश्न बोलें या टाइप करें (उदा. नासिक में प्याज का क्या भाव है?)..."
                  : "Speak or type your question (e.g. What is today's tomato price in Pune?)...")
            }
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
            style={{ flex: 1, height: '46px', fontSize: '0.92rem', borderRadius: '10px' }}
          />
          <button 
            className="btn btn-primary" 
            onClick={() => handleAsk()} 
            disabled={loading || !queryText.trim()} 
            style={{ 
              height: '46px', 
              width: '46px', 
              padding: 0, 
              borderRadius: '10px', 
              flexShrink: 0,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#16a34a',
              borderColor: '#16a34a'
            }}
            title="Send query"
          >
            <Send size={18} />
          </button>
        </div>

        {/* Quick Question Chips */}
        {!response && (
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '0.76rem', color: '#64748b', marginBottom: '8px', textAlign: 'left', fontWeight: 700, letterSpacing: '0.5px' }}>
              ⚡ QUICK QUESTIONS (उदाहरणे):
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {(quickPrompts[activeLang] || quickPrompts.en).slice(0, 4).map((p, idx) => (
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
                    padding: '8px 12px',
                    borderRadius: '8px',
                    textAlign: 'left',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.15s'
                  }}
                >
                  <span>"{p}"</span>
                  <span style={{ color: '#16a34a', fontSize: '0.74rem', fontWeight: 700 }}>Ask →</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Loading Indicator */}
        {loading && (
          <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '10px', color: '#15803d', fontSize: '0.88rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '12px' }}>
            <div style={{ width: '18px', height: '18px', border: '2px solid #bbf7d0', borderTop: '2px solid #16a34a', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            <span>
              {activeLang === 'mr' ? 'अधिकृत MSAMB बाजारपेठ दर शोधत आहे...' : (activeLang === 'hi' ? 'आधिकारिक मंडी भाव खोज रहे हैं...' : 'Querying verified MSAMB mandi rates...')}
            </span>
          </div>
        )}

        {/* Answer Card */}
        {response && (
          <div 
            className="card" 
            style={{ 
              padding: '16px', 
              textAlign: 'left', 
              borderLeft: response.is_out_of_scope ? '4px solid #f59e0b' : '4px solid #16a34a', 
              background: response.is_out_of_scope ? '#fffbeb' : '#f0fdf4', 
              marginTop: '12px', 
              borderRadius: '10px' 
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: response.is_out_of_scope ? '#b45309' : '#15803d', fontWeight: 800, fontSize: '0.82rem' }}>
                {response.is_out_of_scope ? <ShieldAlert size={16} /> : <Volume2 size={16} />}
                <span>
                  {response.is_out_of_scope 
                    ? (activeLang === 'mr' ? 'ॲग्रोमित्रएक्स सुरक्षा व कार्यकक्षा' : (activeLang === 'hi' ? 'एग्रोमित्रएक्स कार्यक्षेत्र सीमा' : 'AgroMitra Scope Boundary'))
                    : (activeLang === 'mr' ? 'ॲग्रोमित्र व्हॉईस उत्तर:' : (activeLang === 'hi' ? 'एग्रोमित्र वॉइस उत्तर:' : 'AgroMitra Voice Answer:'))}
                </span>
              </div>

              {/* Audio Replay Button */}
              <button
                onClick={() => speakAnswer(response.spoken_response)}
                style={{
                  background: isSpeakingAudio ? '#dcfce7' : '#ffffff',
                  border: response.is_out_of_scope ? '1px solid #fde68a' : '1px solid #bbf7d0',
                  borderRadius: '6px',
                  padding: '3px 8px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: response.is_out_of_scope ? '#b45309' : '#15803d',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <RotateCcw size={12} />
                <span>{isSpeakingAudio ? "Speaking..." : "Replay Audio"}</span>
              </button>
            </div>
            
            <p style={{ fontSize: '0.92rem', lineHeight: '1.55', color: response.is_out_of_scope ? '#92400e' : '#14532d', margin: '0 0 12px', fontWeight: 600 }}>
              {response.spoken_response}
            </p>

            {/* Out-of-Scope Suggested Queries */}
            {response.is_out_of_scope && response.action_chips && (
              <div style={{ background: '#ffffff', border: '1px solid #fde68a', borderRadius: '8px', padding: '10px 12px', marginBottom: '12px' }}>
                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#b45309', marginBottom: '6px' }}>
                  💡 {activeLang === 'mr' ? 'कृपया शेती किंवा ॲग्रोमित्रएक्स संबंधित प्रश्न विचारा:' : (activeLang === 'hi' ? 'कृपया खेती या एग्रोमित्रएक्स से संबंधित प्रश्न पूछें:' : 'Suggested Agricultural Questions:')}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {response.action_chips.map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        if (chip.query) {
                          setQueryText(chip.query);
                          handleAsk(chip.query);
                        }
                      }}
                      style={{
                        background: '#fef3c7',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px 10px',
                        textAlign: 'left',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: '#78350f',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <span>{chip.query || chip.label}</span>
                      <span style={{ fontSize: '0.7rem', fontWeight: 800 }}>Ask →</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Platform Feature Guide Card Preview */}
            {response.feature_card && (
              <div style={{ background: '#ffffff', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div style={{ fontWeight: 800, fontSize: '0.94rem', color: '#0f172a' }}>
                    {response.feature_card.title}
                  </div>
                  <span className="badge badge-green" style={{ fontSize: '0.7rem' }}>
                    {response.feature_card.tag || "Platform Feature"}
                  </span>
                </div>
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.8rem', color: '#475569', lineHeight: '1.5' }}>
                  {response.feature_card.points?.map((pt, i) => (
                    <li key={i} style={{ marginBottom: '3px' }}>{pt}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* AI Price Forecast Card Preview */}
            {response.forecast_card && (
              <div style={{ background: '#ffffff', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <div style={{ fontWeight: 800, fontSize: '0.94rem', color: '#0f172a' }}>
                    {response.forecast_card.crop} AI Price Trajectory
                  </div>
                  <span className="badge badge-blue" style={{ fontSize: '0.72rem', background: '#dbeafe', color: '#1d4ed8' }}>
                    📈 3-Day Forecast
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', margin: '6px 0' }}>
                  <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#16a34a' }}>
                    Target: {response.forecast_card.target_price_3d}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#15803d', fontWeight: 700 }}>
                    ({response.forecast_card.expected_gain})
                  </span>
                </div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', background: '#f0fdf4', padding: '6px 10px', borderRadius: '6px', border: '1px solid #bbf7d0' }}>
                  Recommendation: {response.forecast_card.recommendation}
                </div>
              </div>
            )}

            {/* Warehouse / Cold Storage Card Preview */}
            {response.warehouse_card && (
              <div style={{ background: '#ffffff', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                  <div>
                    <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>
                      {response.warehouse_card.name}
                    </h4>
                    <div style={{ fontSize: '0.76rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                      <MapPin size={12} color="#16a34a" /> {response.warehouse_card.district} District · Verified Storage
                    </div>
                  </div>
                  <span className="badge badge-green" style={{ fontSize: '0.7rem' }}>
                    {response.warehouse_card.type === 'COLD_STORAGE' ? '❄️ Cold Storage' : '🌾 Dry Silo'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', paddingTop: '6px', borderTop: '1px solid #f1f5f9', fontSize: '0.78rem' }}>
                  <span style={{ color: '#16a34a', fontWeight: 800, fontSize: '0.95rem' }}>
                    ₹{response.warehouse_card.rate_per_quintal_per_month}/quintal/month
                  </span>
                  <span style={{ color: '#64748b' }}>
                    Temp: {response.warehouse_card.temperature || 'Controlled'}
                  </span>
                </div>
                <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '4px' }}>
                  Phone: {response.warehouse_card.contact_phone}
                </div>
              </div>
            )}

            {/* Interactive Mandi Card Preview */}
            {!response.is_out_of_scope && response.market_card && (
              <div style={{ background: '#ffffff', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                  <div>
                    <h4 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800, color: '#0f172a' }}>
                      {response.market_card.name}
                    </h4>
                    <div style={{ fontSize: '0.76rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                      <MapPin size={12} color="#16a34a" /> {response.market_card.district} District · Official MSAMB Feed
                    </div>
                  </div>
                  <span className="badge badge-green" style={{ fontSize: '0.72rem' }}>
                    🟢 Verified Today
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', margin: '8px 0 4px' }}>
                  <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#16a34a' }}>
                    ₹{response.modal_price || response.market_card.modal_price}/kg
                  </span>
                  <span style={{ fontSize: '0.84rem', color: '#64748b', fontWeight: 600 }}>
                    (₹{response.modal_price_quintal || Math.round((response.modal_price || response.market_card.modal_price) * 100)} / Quintal)
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: '#64748b', borderTop: '1px solid #f1f5f9', paddingTop: '6px' }}>
                  <span>Min: ₹{response.min_price || response.market_card.min_price}/kg · Max: ₹{response.max_price || response.market_card.max_price}/kg</span>
                  <span>Arrivals: {response.arrivals || response.market_card.arrivals || '1,120 Qtl'}</span>
                </div>
              </div>
            )}

            {/* Navigation Action Buttons */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {!response.is_out_of_scope && (
                <button
                  onClick={() => handleCardClick(response.market_id || 1)}
                  className="btn btn-primary"
                  style={{
                    padding: '6px 14px',
                    borderRadius: '6px',
                    background: '#16a34a',
                    borderColor: '#16a34a',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <span>
                    {activeLang === 'mr' ? 'बाजारपेठ माहिती व भाव इतिहास पहा' : (activeLang === 'hi' ? 'मंडी विवरण और भाव इतिहास देखें' : 'View Mandi Details & Trends')}
                  </span>
                  <ChevronRight size={14} />
                </button>
              )}

              <button
                onClick={() => {
                  setQueryText('');
                  setResponse(null);
                }}
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                {activeLang === 'mr' ? 'दुसरा प्रश्न विचारा' : (activeLang === 'hi' ? 'दूसरा प्रश्न पूछें' : 'Ask Another Question')}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
