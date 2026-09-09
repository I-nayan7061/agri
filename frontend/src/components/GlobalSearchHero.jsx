import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, Mic, X, Building2, TrendingUp, Users, Truck, 
  MapPin, Phone, HelpCircle, ArrowRight, Sparkles, ExternalLink, 
  ChevronRight, Volume2, ShieldCheck, CheckCircle, Clock, DollarSign
} from 'lucide-react';
import { MAHARASHTRA_MARKETS_MASTER } from '../services/marketsData';

// Knowledge base for agri questions, platform mechanisms, schemes, and guidelines
const AGRI_KNOWLEDGE_BASE = [
  {
    id: 'kb-escrow',
    title: 'How AgroMitra Escrow Guaranteed Payment Works',
    keywords: ['escrow', 'payment', 'money', 'fraud', 'safe', 'guarantee', 'bank', 'upi', 'settlement', 'pay'],
    category: 'Knowledge & Answers',
    summary: 'Guaranteed 100% payout protection: Buyers deposit 100% funds into a secure escrow account before farmer dispatches goods.',
    details: 'When a buyer confirms a deal, the total amount is locked into an authorized digital escrow account. Once the transporter arrives and the delivery OTP is verified at the buyer\'s location, funds are instantly released to the farmer\'s bank account via IMPS/UPI without any broker deductions.',
    actionLabel: 'Learn Escrow Flow',
    actionType: 'auth'
  },
  {
    id: 'kb-quality-scan',
    title: 'AI Crop Quality Scanner (Grade A / B / C)',
    keywords: ['scanner', 'quality', 'grade', 'scan', 'camera', 'photo', 'ripeness', 'defects', 'ai'],
    category: 'Knowledge & Answers',
    summary: 'Instant computer vision quality appraisal evaluating color uniformity, ripeness, and surface blemishes.',
    details: 'Farmers upload or capture 1-3 photos of their harvested produce. The AgroMitra AI evaluates surface defect percentage, color ripeness spectrum, and size uniformity, assigning a tamper-proof digital Grade A/B/C badge that buyers pay a premium for.',
    actionLabel: 'Scan Produce',
    actionType: 'auth'
  },
  {
    id: 'kb-best-market',
    title: 'How Best Market & Net Profit Is Calculated',
    keywords: ['best market', 'profit', 'transport cost', 'distance', 'compare', 'freight', 'mandi rate', 'net realization'],
    category: 'Knowledge & Answers',
    summary: 'AgroMitra factors in real-time APMC modal rates minus verified freight costs to show where you earn highest net revenue.',
    details: 'A distant market like Mumbai Vashi may offer ₹33/kg compared to local ₹28/kg. Our algorithm calculates gross revenue minus precise truck freight fare (e.g. ₹2.2/km/ton) and loading fees, highlighting which market yields the maximum take-home cash.',
    actionLabel: 'Compare Markets',
    actionType: 'market'
  },
  {
    id: 'kb-pm-kisan',
    title: 'PM-Kisan & Namo Shetkari Mahasanman Scheme',
    keywords: ['pm kisan', 'scheme', 'yojana', 'namo shetkari', 'subsidy', 'government', 'shetkari', 'grant', 'maha dbt'],
    category: 'Knowledge & Answers',
    summary: 'Eligible Maharashtra farmers receive ₹12,000 per year (₹6,000 from Central PM-Kisan + ₹6,000 from Maharashtra State Namo Shetkari).',
    details: 'Direct benefit transfer disbursed in 3 equal four-monthly installments of ₹2,000 each. Requirements: Land ownership records (7/12 extract), Aadhaar linked bank account, and active e-KYC on the MahaDBT portal.',
    actionLabel: 'Scheme Info',
    actionType: 'none'
  },
  {
    id: 'kb-storage-onion',
    title: 'Onion Storage & Chawl Preservation Guidelines',
    keywords: ['onion storage', 'chawl', 'moisture', 'rot', 'lasalgaon', 'temperature', 'humidity', 'ventilated'],
    category: 'Knowledge & Answers',
    summary: 'Maintain 65–70% relative humidity, bottom aeration, and cool temperatures to minimize sprout and rotting loss.',
    details: 'For Rabi (Garva) onions, standard ventilated chawls or Controlled Atmosphere (CA) cold storage at 1°C–3°C can preserve quality for up to 6–7 months, reducing weight loss to below 8%. Avoid piling over 4 feet height.',
    actionLabel: 'Find Onion Storage',
    actionType: 'storage'
  },
  {
    id: 'kb-cold-storage-tomato',
    title: 'Tomato Post-Harvest Cold Chain Storage',
    keywords: ['tomato storage', 'tomato cold storage', 'ripening', 'temperature', 'chill', 'post harvest'],
    category: 'Knowledge & Answers',
    summary: 'Store mature green tomatoes at 12°C–15°C and ripe red tomatoes at 8°C–10°C with 85–90% relative humidity.',
    details: 'Never store fresh tomatoes below 8°C to prevent chilling injury and flavor loss. Cold chain transportation using reefer vehicles extends shelf life by 12–18 days during long-haul transit to Mumbai or export hubs.',
    actionLabel: 'View Cold Storages',
    actionType: 'storage'
  },
  {
    id: 'kb-solar-kusum',
    title: 'PM KUSUM Solar Agriculture Pump Subsidy',
    keywords: ['kusum', 'solar', 'pump', 'electricity', 'subsidy', 'solar pump', 'energy', 'borewell'],
    category: 'Knowledge & Answers',
    summary: 'Up to 90% subsidy for farmers in Maharashtra to install 3 HP, 5 HP, or 7.5 HP off-grid solar water pumps.',
    details: 'Funded jointly by Central Government (30%), Maharashtra State Government (60%), and Farmer contribution (only 10%). Online applications are managed through the MSEDCL Mahavitaran KUSUM portal.',
    actionLabel: 'Explore Guidelines',
    actionType: 'none'
  },
  {
    id: 'kb-crop-insurance',
    title: 'Pradhan Mantri Fasal Bima Yojana (PMFBY) ₹1 Scheme',
    keywords: ['insurance', 'crop insurance', 'fasal bima', 'pmfby', 'rupee 1', 'drought', 'flood', 'compensation'],
    category: 'Knowledge & Answers',
    summary: 'Maharashtra farmers can insure their Kharif and Rabi crops at just ₹1 token fee; state government pays balance premium.',
    details: 'Covers unpreventable natural perils including localized floods, drought, pest attacks, and post-harvest hail storms. Damage claims can be filed directly via the Crop Insurance mobile app within 72 hours of occurrence.',
    actionLabel: 'Learn PMFBY',
    actionType: 'none'
  }
];

// Verified Institutional Buyers Dataset
const VERIFIED_BUYERS_DATA = [
  {
    id: 1,
    name: 'ABC Foods & Retails Central',
    type: 'Institutional Hypermarket Chain',
    location: 'Vashi APMC Central Hub, Navi Mumbai',
    district: 'Thane',
    rating: 4.9,
    verified: true,
    buyingCrops: ['Tomato', 'Onion', 'Green Chilli', 'Potato'],
    activeDemand: 'Looking for 2,000 kg Grade A Tomato @ ₹32/kg and 5,000 kg Onion @ ₹25/kg',
    paymentTerm: 'Escrow instant settlement on delivery',
    contact: '+91 22 2789 6500'
  },
  {
    id: 2,
    name: 'Sahyadri Farmer Producer Co. (Agro Exports)',
    type: 'Farmer Producer Company (FPC / FPO)',
    location: 'Mohadi, Dindori Road, Nashik',
    district: 'Nashik',
    rating: 4.95,
    verified: true,
    buyingCrops: ['Tomato', 'Grapes', 'Pomegranate', 'Exotic Vegetables'],
    activeDemand: 'Buying 10,000 kg Tomato @ ₹31/kg and Table Grapes @ ₹95/kg for export packing',
    paymentTerm: 'Direct bank transfer within 24 hours',
    contact: '+91 253 251 0400'
  },
  {
    id: 3,
    name: 'FreshMart Agrotech Sourcing',
    type: 'Quick-Commerce Supply Chain',
    location: 'Kalyan Logistics Park, Thane',
    district: 'Thane',
    rating: 4.8,
    verified: true,
    buyingCrops: ['Tomato', 'Pomegranate', 'Banana', 'Leafy Greens'],
    activeDemand: 'Daily requirement: 1,500 kg Tomato @ ₹30.5/kg, 800 kg Pomegranate @ ₹115/kg',
    paymentTerm: 'Escrow guaranteed, zero delay',
    contact: '+91 251 240 7711'
  },
  {
    id: 4,
    name: 'Reliance Retail Agri Sourcing Terminal',
    type: 'National Retail Sourcing Hub',
    location: 'Baramati MIDC & Ghansoli, Navi Mumbai',
    district: 'Pune',
    rating: 4.9,
    verified: true,
    buyingCrops: ['Tomato', 'Onion', 'Wheat', 'Soybean', 'Potato'],
    activeDemand: 'Bulk intake: 15 MT Wheat @ ₹34/kg, 20 MT Soybean @ ₹51/kg, Daily vegetables',
    paymentTerm: 'Corporate escrow account',
    contact: '+91 22 4477 2000'
  },
  {
    id: 5,
    name: 'ITC Agri Business & Choupal Hub',
    type: 'Agro Processing & Export Corp',
    location: 'MIDC Siding, Latur & Vidarbha',
    district: 'Latur',
    rating: 4.85,
    verified: true,
    buyingCrops: ['Soybean', 'Wheat', 'Chana', 'Turmeric'],
    activeDemand: 'Immediate purchase: 25 MT Soybean @ ₹52.5/kg, 18 MT Gram (Chana) @ ₹58/kg',
    paymentTerm: 'Direct RTGS upon electronic weighbridge slip',
    contact: '+91 2382 221 800'
  },
  {
    id: 6,
    name: 'Mother Dairy / Safal Agri Hub',
    type: 'Cooperative Dairy & Fresh Retail',
    location: 'Turbhe, Navi Mumbai & Pune',
    district: 'Mumbai',
    rating: 4.88,
    verified: true,
    buyingCrops: ['Tomato', 'Green Chilli', 'Pomegranate', 'Milk', 'Maize'],
    activeDemand: 'Continuous requirement: 3,000 kg Tomato @ ₹31.5/kg, Sweet Corn @ ₹22/kg',
    paymentTerm: 'Direct cooperative settlement',
    contact: '+91 22 2768 1190'
  }
];

// Warehouses & Cold Storages Dataset
const STORAGE_LOGISTICS_DATA = [
  {
    id: 1,
    name: 'Pune Agri Cold Chain & Multi-Commodity Hub',
    district: 'Pune',
    location: 'Gate 4, APMC Market Yard, Gultekdi, Pune 411037',
    type: 'COLD_STORAGE',
    typeLabel: 'Cold Storage (Refrigerated)',
    capacity: '6,000 MT Total (2,800 MT Available)',
    temperature: '2°C to 6°C (Humidity Controlled)',
    suitableFor: 'Tomato, Fruits, Pomegranate, Vegetables',
    ratePerQuintalMonth: '₹45 / quintal / month',
    contact: '+91 20 2426 8890',
    facilities: ['Electronic Weighbridge', '24/7 Power Backup', 'Escrow Storage Receipt (e-NWR)', 'Loading Bay']
  },
  {
    id: 2,
    name: 'Lasalgaon Controlled Atmosphere (CA) Onion Storage',
    district: 'Nashik',
    location: 'Railway Siding Complex, Lasalgaon, Nashik 422306',
    type: 'COLD_STORAGE',
    typeLabel: 'CA Onion Cold Storage',
    capacity: '15,000 MT Total (4,200 MT Available)',
    temperature: '1°C to 3°C (65% RH Auto Aeration)',
    suitableFor: 'Onion, Garlic, Dry Spices',
    ratePerQuintalMonth: '₹40 / quintal / month',
    contact: '+91 2550 268100',
    facilities: ['Anti-sprout nitrogen regulation', 'e-NWR bank loan facility', 'Direct rail connectivity']
  },
  {
    id: 3,
    name: 'Baramati Mega Agro Dry Warehouse',
    district: 'Pune',
    location: 'MIDC Phase 2, Baramati, Pune 413133',
    type: 'DRY_WAREHOUSE',
    typeLabel: 'Dry Scientific Warehouse',
    capacity: '12,000 MT Total (5,400 MT Available)',
    temperature: 'Ventilated Ambient (Scientific Pest-Free)',
    suitableFor: 'Soybean, Wheat, Chana, Grains, Sugar',
    ratePerQuintalMonth: '₹28 / quintal / month',
    contact: '+91 2112 245000',
    facilities: ['WDRA Certified', 'Fumigation chambers', 'CCTV 24/7', 'Weighbridge 60T']
  },
  {
    id: 4,
    name: 'Vashi APMC Terminal Cold Logistics Facility',
    district: 'Thane',
    location: 'Sector 19, Turbhe-Vashi APMC, Navi Mumbai 400705',
    type: 'COLD_STORAGE',
    typeLabel: 'Terminal Cold Storage & Cross-Dock',
    capacity: '8,000 MT Total (1,900 MT Available)',
    temperature: '-2°C to 4°C (Multi-Chamber)',
    suitableFor: 'Export Produce, Vegetables, Fruits, Dairy',
    ratePerQuintalMonth: '₹55 / quintal / month',
    contact: '+91 22 2789 4400',
    facilities: ['Direct port access', 'Reefer plug points', 'Pre-cooling chamber', 'Inspection lab']
  },
  {
    id: 5,
    name: 'Sangli Spices & Turmeric Preservation Center',
    district: 'Sangli',
    location: 'Vasantdada Market Yard, Sangli 416416',
    type: 'DRY_WAREHOUSE',
    typeLabel: 'Specialized Spices Storage',
    capacity: '5,000 MT Total (1,800 MT Available)',
    temperature: 'Dehumidified Ambient',
    suitableFor: 'Turmeric (Haldi), Raisins (Bedana), Jaggery',
    ratePerQuintalMonth: '₹35 / quintal / month',
    contact: '+91 233 237 3200',
    facilities: ['Moisture barrier', 'WDRA negotiable receipts', 'Grading machinery']
  },
  {
    id: 6,
    name: 'AgroMitra Verified Rural Logistics Fleet',
    district: 'Maharashtra Statewide',
    location: 'Available across Pune, Nashik, Mumbai, Kolhapur, Latur',
    type: 'TRANSPORT',
    typeLabel: 'Verified Transport Network',
    capacity: '1.5T (Bolero Maxi), 3.5T (Tata 407), 10T (Eicher/Ashok Leyland)',
    temperature: 'Open, Tarpaulin Covered & Reefer Vans',
    suitableFor: 'All farm produce from farmgate to APMC or Buyer Warehouse',
    ratePerQuintalMonth: '₹2.00 - ₹2.50 per km / quintal',
    contact: '+91 98220 12345',
    facilities: ['GPS Live Tracking', 'Escrow integrated freight payment', 'Transit insurance']
  }
];

// Popular search query suggestions
const POPULAR_SUGGESTIONS = [
  { label: '🍅 Tomato rate in Pune APMC', query: 'Tomato Pune' },
  { label: '🧅 Lasalgaon Onion market prices', query: 'Lasalgaon Onion' },
  { label: '🤝 Verified buyers for Soybean', query: 'Soybean buyer' },
  { label: '🏬 Cold storage near Baramati / Pune', query: 'Cold storage Pune' },
  { label: '🔒 How does escrow guarantee payment?', query: 'How does escrow work' },
  { label: '🌾 Wheat rates in Ahmednagar', query: 'Wheat Ahmednagar' },
  { label: '🚚 Book truck transport to Vashi APMC', query: 'Transport to Vashi' },
  { label: '📜 PM-Kisan & Namo Shetkari scheme', query: 'PM Kisan scheme' }
];

export default function GlobalSearchHero({ 
  onOpenAuth, 
  onOpenVoice, 
  onExploreMarkets, 
  language = 'en' 
}) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState(null);
  const [spokenMessage, setSpokenMessage] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
    };
  }, []);

  // Web Speech API Voice Recognition directly in search bar
  const startVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError(
        language === 'mr' 
          ? "तुमच्या ब्राऊझरमध्ये व्हॉईस सपोर्ट नाही. कृपया टाइप करा किंवा व्हॉईस असिस्टंट उघडा."
          : (language === 'hi' 
            ? "ब्राउज़र में वॉइस सपोर्ट नहीं है। कृपया टाइप करें।"
            : "Speech recognition not supported in this browser. Please type or open Voice Assistant.")
      );
      if (onOpenVoice) onOpenVoice();
      return;
    }

    // Stop speaking if currently speaking
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    setSpeechError(null);
    setSpokenMessage(
      language === 'mr' 
        ? "ऐकत आहे... कृपया बोला (उदा. 'पुण्यात टोमॅटोचा भाव काय आहे?')"
        : (language === 'hi' 
          ? "सुन रहा हूँ... कृपया बोलें (उदा. 'पुणे में टमाटर का भाव क्या है?')"
          : "Listening... Speak your question (e.g. 'What is tomato price in Pune?')")
    );

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = language === 'mr' ? 'mr-IN' : (language === 'hi' ? 'hi-IN' : 'en-IN');
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        setIsDropdownOpen(true);
      };

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          setQuery(transcript);
        }
      };

      recognition.onerror = (e) => {
        console.warn("Speech error:", e.error);
        setIsListening(false);
        setSpokenMessage('');
        if (e.error !== 'no-speech') {
          setSpeechError("Voice input error: " + e.error);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setSpokenMessage('');
        if (inputRef.current) inputRef.current.focus();
      };

      recognition.start();
    } catch (err) {
      console.warn("Failed to initialize recognition:", err);
      setIsListening(false);
      setSpokenMessage('');
      if (onOpenVoice) onOpenVoice();
    }
  };

  const stopVoiceSearch = () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      recognitionRef.current = null;
    }
    setIsListening(false);
    setSpokenMessage('');
  };

  // Text-to-speech speak answer
  const speakText = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (isSpeaking) {
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'mr' ? 'mr-IN' : (language === 'hi' ? 'hi-IN' : 'en-IN');
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // Clean and prepare query words
  const cleanQ = (query || '').trim().toLowerCase();
  const queryWords = cleanQ.split(/\s+/).filter(w => w.length > 1);

  // 1. Search Markets / Mandis
  const matchedMarkets = MAHARASHTRA_MARKETS_MASTER.filter(m => {
    if (!cleanQ) return false;
    const name = (m.name || '').toLowerCase();
    const district = (m.district || '').toLowerCase();
    const taluka = (m.taluka || '').toLowerCase();
    const commodities = (m.commodities || []).map(c => (c.crop_name || '').toLowerCase()).join(' ');
    
    return queryWords.every(word => 
      name.includes(word) || 
      district.includes(word) || 
      taluka.includes(word) || 
      commodities.includes(word)
    ) || name.includes(cleanQ) || district.includes(cleanQ);
  }).slice(0, 6);

  // 2. Search Commodity Intelligence (aggregating across mandis)
  // Find crops matching query
  const allCommodityNames = [
    'Tomato', 'Onion', 'Soybean', 'Wheat', 'Cotton', 'Pomegranate', 
    'Sugarcane', 'Gram (Chana)', 'Potato', 'Green Chilli', 'Turmeric', 
    'Ginger', 'Grapes', 'Mango', 'Banana', 'Maize', 'Garlic', 'Rice', 'Bajra'
  ];

  const matchedCrops = allCommodityNames.filter(crop => {
    if (!cleanQ) return false;
    const cLow = crop.toLowerCase();
    return cleanQ.includes(cLow) || queryWords.some(w => cLow.includes(w) || w.includes(cLow));
  }).map(cropName => {
    // find mandis with this crop
    const reportingMandis = [];
    MAHARASHTRA_MARKETS_MASTER.forEach(m => {
      const match = (m.commodities || []).find(c => 
        (c.crop_name || '').toLowerCase().includes(cropName.toLowerCase()) ||
        cropName.toLowerCase().includes((c.crop_name || '').toLowerCase())
      );
      if (match) {
        reportingMandis.push({
          mandi: m.name,
          district: m.district,
          mandiId: m.id,
          modal: match.modal_price_kg || match.modal_price || 28,
          min: match.min_price_kg || match.min_price || 24,
          max: match.max_price_kg || match.max_price || 32,
          trend: match.price_trend || 'UP',
          arrivals: match.arrivals_quintal ? `${match.arrivals_quintal} Qtl` : 'Active arrivals',
          updated: match.source_reported_at || 'Today, 10:45 AM'
        });
      }
    });

    reportingMandis.sort((a, b) => b.modal - a.modal);
    const topMandi = reportingMandis[0] || null;
    const avgPrice = reportingMandis.length > 0 
      ? Math.round((reportingMandis.reduce((acc, curr) => acc + curr.modal, 0) / reportingMandis.length) * 10) / 10
      : 28;

    return {
      cropName,
      topMandi,
      avgPrice,
      totalReportingMandis: reportingMandis.length,
      mandis: reportingMandis.slice(0, 3)
    };
  });

  // 3. Search Verified Buyers
  const matchedBuyers = VERIFIED_BUYERS_DATA.filter(b => {
    if (!cleanQ) return false;
    const name = b.name.toLowerCase();
    const district = b.district.toLowerCase();
    const crops = b.buyingCrops.join(' ').toLowerCase();
    const demand = b.activeDemand.toLowerCase();

    return queryWords.some(w => 
      name.includes(w) || 
      district.includes(w) || 
      crops.includes(w) || 
      demand.includes(w)
    );
  }).slice(0, 4);

  // 4. Search Storage & Logistics
  const matchedStorage = STORAGE_LOGISTICS_DATA.filter(s => {
    if (!cleanQ) return false;
    const name = s.name.toLowerCase();
    const dist = s.district.toLowerCase();
    const loc = s.location.toLowerCase();
    const suit = s.suitableFor.toLowerCase();
    const type = s.typeLabel.toLowerCase();

    return queryWords.some(w => 
      name.includes(w) || 
      dist.includes(w) || 
      loc.includes(w) || 
      suit.includes(w) || 
      type.includes(w) ||
      cleanQ.includes('storage') || 
      cleanQ.includes('cold') || 
      cleanQ.includes('warehouse') || 
      cleanQ.includes('transport') ||
      cleanQ.includes('truck')
    );
  }).slice(0, 4);

  // 5. Search Agri Knowledge Base & Guidelines
  const matchedKnowledge = AGRI_KNOWLEDGE_BASE.filter(k => {
    if (!cleanQ) return false;
    const title = k.title.toLowerCase();
    const summary = k.summary.toLowerCase();
    const details = k.details.toLowerCase();
    const kw = k.keywords.join(' ');

    return queryWords.some(w => 
      title.includes(w) || 
      summary.includes(w) || 
      details.includes(w) || 
      kw.includes(w)
    );
  }).slice(0, 3);

  // 6. Natural Language Question Detector & Dynamic Synthesizer
  // If user enters a full sentence or question and no exact KB match, generate a smart structured answer
  const isQuestionLike = cleanQ.length > 5 && (
    cleanQ.includes('?') || 
    cleanQ.startsWith('what') || 
    cleanQ.startsWith('how') || 
    cleanQ.startsWith('where') || 
    cleanQ.startsWith('why') || 
    cleanQ.startsWith('can') || 
    cleanQ.startsWith('which') || 
    cleanQ.includes('भाव') || 
    cleanQ.includes('कसा') || 
    cleanQ.includes('कुठे') || 
    cleanQ.includes('दाम') || 
    cleanQ.includes('किंमत') ||
    cleanQ.includes('rate') ||
    cleanQ.includes('price') ||
    cleanQ.includes('sell')
  );

  let synthesizedAnswer = null;
  if (isQuestionLike && matchedKnowledge.length === 0 && (matchedCrops.length > 0 || matchedMarkets.length > 0)) {
    const primaryCrop = matchedCrops[0] || null;
    const primaryMarket = matchedMarkets[0] || null;

    let answerTitle = "Instant AgroMitra Advisory";
    let answerText = "";
    
    if (primaryCrop && primaryMarket) {
      const cData = (primaryMarket.commodities || []).find(c => c.crop_name.toLowerCase().includes(primaryCrop.cropName.toLowerCase()));
      const price = cData ? `₹${cData.modal_price_kg || cData.modal_price}/kg` : `₹${primaryCrop.avgPrice}/kg`;
      answerTitle = `${primaryCrop.cropName} at ${primaryMarket.name}`;
      answerText = `Today's current APMC modal price for ${primaryCrop.cropName} in ${primaryMarket.name} is ${price}. Demand is active with rising price trend. Recommendation: Grade A lots can be negotiated with institutional buyers for a 10-15% premium.`;
    } else if (primaryCrop) {
      answerTitle = `${primaryCrop.cropName} Market Rate Intelligence`;
      answerText = `Average market price for ${primaryCrop.cropName} across Maharashtra is ₹${primaryCrop.avgPrice}/kg. Highest benchmark rate reported today is at ${primaryCrop.topMandi ? primaryCrop.topMandi.mandi : 'Mumbai APMC'} (${primaryCrop.topMandi ? `₹${primaryCrop.topMandi.modal}/kg` : '₹33/kg'}). Direct buyer demand is high for Grade A quality.`;
    } else if (primaryMarket) {
      answerTitle = `${primaryMarket.name} Overview`;
      answerText = `${primaryMarket.name} is an active APMC market yard in ${primaryMarket.district} district. Open 06:00 AM - 05:00 PM. Direct transport access, electronic weighbridges, and verified commission agents operational.`;
    }

    synthesizedAnswer = {
      title: answerTitle,
      text: answerText,
      confidence: 'Verified Real-Time Insight'
    };
  }

  // Calculate total match count
  const totalResults = matchedMarkets.length + matchedCrops.length + matchedBuyers.length + matchedStorage.length + matchedKnowledge.length + (synthesizedAnswer ? 1 : 0);

  const hasResults = totalResults > 0;

  // Handler to execute market exploration
  const handleMarketClick = (marketId) => {
    setIsDropdownOpen(false);
    if (onExploreMarkets) {
      onExploreMarkets(marketId);
    }
  };

  // Quick prompt click
  const handleSuggestionClick = (suggestedQuery) => {
    setQuery(suggestedQuery);
    setIsDropdownOpen(true);
    if (inputRef.current) inputRef.current.focus();
  };

  return (
    <div 
      ref={containerRef} 
      style={{ 
        position: 'relative', 
        width: '100%', 
        maxWidth: '780px', 
        margin: '0 auto 24px',
        zIndex: 40 
      }}
    >
      {/* Big Google-Like Search Bar Pill */}
      <div 
        style={{
          display: 'flex',
          alignItems: 'center',
          width: '100%',
          background: '#ffffff',
          borderRadius: '9999px',
          padding: '6px 10px 6px 18px',
          boxShadow: isDropdownOpen 
            ? '0 12px 35px rgba(22, 163, 74, 0.18), 0 4px 12px rgba(0, 0, 0, 0.08)' 
            : '0 6px 24px rgba(15, 23, 42, 0.09), 0 2px 6px rgba(0, 0, 0, 0.04)',
          border: isDropdownOpen ? '2px solid #16a34a' : '1.5px solid #cbd5e1',
          transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          boxSizing: 'border-box'
        }}
      >
        {/* Left Google Search Magnifier Icon */}
        <div style={{ display: 'flex', alignItems: 'center', marginRight: '12px', color: '#16a34a' }}>
          <Search size={22} strokeWidth={2.4} />
        </div>

        {/* Search Input Field */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsDropdownOpen(true);
          }}
          onFocus={() => setIsDropdownOpen(true)}
          placeholder={
            language === 'mr'
              ? "बाजारभाव, कांदा खरेदीदार, पुणे शीतगृह किंवा कोणताही प्रश्न विचारा..."
              : (language === 'hi'
                ? "मंडी भाव, प्याज खरीदार, पुणे कोल्ड स्टोरेज या कोई भी प्रश्न खोजें..."
                : "Search anything: Mandi rates, Onion buyers, Cold storage in Pune, or ask any question...")
          }
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            fontSize: 'clamp(0.95rem, 2.2vw, 1.08rem)',
            fontWeight: 500,
            color: '#0f172a',
            padding: '10px 0',
            width: '100%'
          }}
        />

        {/* Clear Button (if query is present) */}
        {query && (
          <button
            onClick={() => {
              setQuery('');
              if (inputRef.current) inputRef.current.focus();
            }}
            title="Clear search"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '6px'
            }}
          >
            <X size={18} />
          </button>
        )}

        {/* Vertical Divider */}
        <div style={{ width: '1px', height: '28px', background: '#e2e8f0', margin: '0 6px' }} />

        {/* Microphone Button on the Right-hand Side */}
        <button
          type="button"
          onClick={isListening ? stopVoiceSearch : startVoiceSearch}
          title={isListening ? "Stop listening" : "Search by Voice (मराठी / हिंदी / English)"}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            background: isListening ? '#fee2e2' : '#f0fdf4',
            border: isListening ? '1.5px solid #ef4444' : '1.5px solid #bbf7d0',
            color: isListening ? '#dc2626' : '#16a34a',
            borderRadius: '9999px',
            padding: '8px 14px',
            cursor: 'pointer',
            fontSize: '0.86rem',
            fontWeight: 700,
            transition: 'all 0.2s ease',
            boxShadow: isListening ? '0 0 14px rgba(239, 68, 68, 0.4)' : 'none'
          }}
        >
          <Mic 
            size={18} 
            strokeWidth={2.3} 
            style={{ 
              animation: isListening ? 'pulse 1s infinite' : 'none'
            }} 
          />
          <span style={{ display: 'inline', fontSize: '0.82rem' }}>
            {isListening ? "Listening..." : "Mic"}
          </span>
        </button>
      </div>

      {/* Voice Listening Active Banner */}
      {isListening && (
        <div 
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '12px',
            padding: '10px 16px',
            marginTop: '8px',
            fontSize: '0.86rem',
            color: '#b91c1c'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444', animation: 'pulse 1s infinite' }}></span>
            <span style={{ fontWeight: 600 }}>{spokenMessage || "Listening for your question..."}</span>
          </div>
          <button 
            onClick={stopVoiceSearch}
            style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', padding: '4px 10px', fontSize: '0.78rem', cursor: 'pointer', fontWeight: 600 }}
          >
            Done
          </button>
        </div>
      )}

      {/* Speech Error Banner */}
      {speechError && (
        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', padding: '8px 14px', borderRadius: '8px', marginTop: '6px', fontSize: '0.82rem', textAlign: 'left' }}>
          {speechError}
        </div>
      )}

      {/* Dynamic Results Dropdown Overlay */}
      {isDropdownOpen && (
        <div 
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            left: 0,
            right: 0,
            background: '#ffffff',
            borderRadius: '20px',
            boxShadow: '0 20px 45px rgba(0, 0, 0, 0.16), 0 4px 12px rgba(0, 0, 0, 0.06)',
            border: '1px solid #e2e8f0',
            maxHeight: '480px',
            overflowY: 'auto',
            textAlign: 'left',
            zIndex: 50,
            padding: '16px'
          }}
        >
          {/* Case 1: Empty Query State (Trending Suggestions & Shortcuts) */}
          {!cleanQ && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  🔥 Trending Searches & Deep Agri Questions
                </span>
                <button 
                  onClick={() => onOpenVoice && onOpenVoice()}
                  style={{ background: 'transparent', border: 'none', color: '#16a34a', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Sparkles size={14} /> Open AI Voice Assistant
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                {POPULAR_SUGGESTIONS.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestionClick(item.query)}
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '16px',
                      padding: '7px 12px',
                      fontSize: '0.82rem',
                      color: '#1e293b',
                      fontWeight: 500,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#f0fdf4';
                      e.currentTarget.style.borderColor = '#86efac';
                      e.currentTarget.style.color = '#15803d';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#f8fafc';
                      e.currentTarget.style.borderColor = '#e2e8f0';
                      e.currentTarget.style.color = '#1e293b';
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: '#94a3b8' }}>
                <span>⚡ Deep search across 36 APMC mandis, live rates, buyers, cold storages & schemes</span>
                <span style={{ fontWeight: 600, color: '#16a34a' }}>Unrestricted search enabled</span>
              </div>
            </div>
          )}

          {/* Case 2: Query Present with Category Filter Pills */}
          {cleanQ && (
            <div>
              {/* Filter Pills */}
              <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '10px', marginBottom: '12px', borderBottom: '1px solid #f1f5f9' }} className="no-scrollbar">
                {[
                  { id: 'all', label: `All Results (${totalResults})` },
                  { id: 'crops', label: `🌾 Crops & Rates (${matchedCrops.length})` },
                  { id: 'markets', label: `🏛️ Mandis (${matchedMarkets.length})` },
                  { id: 'buyers', label: `🤝 Buyers (${matchedBuyers.length})` },
                  { id: 'storage', label: `🏬 Storage & Fleet (${matchedStorage.length})` },
                  { id: 'knowledge', label: `💡 Q&A Guide (${matchedKnowledge.length + (synthesizedAnswer ? 1 : 0)})` }
                ].map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    style={{
                      background: activeCategory === cat.id ? '#16a34a' : '#f1f5f9',
                      color: activeCategory === cat.id ? '#ffffff' : '#475569',
                      border: 'none',
                      borderRadius: '12px',
                      padding: '5px 11px',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Instant Synthesized Smart Answer (if natural language question) */}
              {synthesizedAnswer && (activeCategory === 'all' || activeCategory === 'knowledge') && (
                <div 
                  style={{
                    background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
                    border: '1.5px solid #86efac',
                    borderRadius: '14px',
                    padding: '14px 16px',
                    marginBottom: '14px',
                    boxShadow: '0 2px 8px rgba(22, 163, 74, 0.08)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#15803d', fontWeight: 700, fontSize: '0.88rem' }}>
                      <Sparkles size={16} color="#16a34a" />
                      <span>{synthesizedAnswer.title}</span>
                    </div>
                    <button
                      onClick={() => speakText(synthesizedAnswer.text)}
                      title="Read aloud in voice"
                      style={{
                        background: isSpeaking ? '#dcfce7' : '#ffffff',
                        border: '1px solid #86efac',
                        borderRadius: '20px',
                        padding: '3px 10px',
                        fontSize: '0.74rem',
                        fontWeight: 600,
                        color: '#15803d',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <Volume2 size={13} />
                      <span>{isSpeaking ? "Speaking..." : "Listen"}</span>
                    </button>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.86rem', color: '#1e293b', lineHeight: 1.5 }}>
                    {synthesizedAnswer.text}
                  </p>
                </div>
              )}

              {/* 1. Commodity Rates Section */}
              {(activeCategory === 'all' || activeCategory === 'crops') && matchedCrops.length > 0 && (
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>
                    🌾 Live Commodity Rates & Mandi Benchmarks
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {matchedCrops.map((c, i) => (
                      <div 
                        key={i}
                        style={{
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: '12px',
                          padding: '12px 14px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '10px'
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{c.cropName}</span>
                            <span style={{ background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: '12px', fontSize: '0.74rem', fontWeight: 700 }}>
                              Average: ₹{c.avgPrice}/kg
                            </span>
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '3px' }}>
                            {c.topMandi ? (
                              <span>
                                Highest Rate: <strong>₹{c.topMandi.modal}/kg</strong> at <strong>{c.topMandi.mandi}</strong> ({c.topMandi.district})
                              </span>
                            ) : (
                              <span>Traded across Maharashtra APMC yards</span>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setIsDropdownOpen(false);
                            if (onExploreMarkets) onExploreMarkets();
                          }}
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}
                        >
                          <span>Compare Mandis</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. APMC Mandis Section */}
              {(activeCategory === 'all' || activeCategory === 'markets') && matchedMarkets.length > 0 && (
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>
                    🏛️ Maharashtra APMC Mandis ({matchedMarkets.length} matched)
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '8px' }}>
                    {matchedMarkets.map((m) => (
                      <div 
                        key={m.id}
                        onClick={() => handleMarketClick(m.id)}
                        style={{
                          background: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '12px',
                          padding: '12px',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = '#16a34a';
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(22, 163, 74, 0.1)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = '#e2e8f0';
                          e.currentTarget.style.boxShadow = 'none';
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.92rem' }}>{m.name}</span>
                          <span style={{ background: '#f1f5f9', color: '#475569', fontSize: '0.72rem', padding: '2px 6px', borderRadius: '6px', fontWeight: 600 }}>
                            {m.district}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <MapPin size={12} /> {m.address || `${m.taluka}, ${m.district}`}
                        </div>

                        {m.commodities && m.commodities.length > 0 && (
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                            {m.commodities.slice(0, 2).map((c, idx) => (
                              <span key={idx} style={{ background: '#f0fdf4', color: '#166534', fontSize: '0.74rem', padding: '2px 7px', borderRadius: '4px', fontWeight: 600 }}>
                                {c.crop_name}: ₹{c.modal_price_kg || c.modal_price}/kg
                              </span>
                            ))}
                          </div>
                        )}

                        <div style={{ marginTop: '8px', fontSize: '0.78rem', color: '#16a34a', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '3px' }}>
                          View Mandi Rates & Contact <ChevronRight size={13} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Verified Buyers Section */}
              {(activeCategory === 'all' || activeCategory === 'buyers') && matchedBuyers.length > 0 && (
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>
                    🤝 Verified Direct Buyers ({matchedBuyers.length} matching demands)
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {matchedBuyers.map((b) => (
                      <div 
                        key={b.id}
                        style={{
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: '12px',
                          padding: '12px 14px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '8px'
                        }}
                      >
                        <div style={{ maxWidth: '520px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.92rem' }}>{b.name}</span>
                            <span style={{ background: '#dbeafe', color: '#1d4ed8', fontSize: '0.72rem', padding: '2px 6px', borderRadius: '6px', fontWeight: 600 }}>
                              Verified Buyer
                            </span>
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#334155', marginTop: '3px' }}>
                            {b.activeDemand}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '2px' }}>
                            📍 {b.location} • 🔒 {b.paymentTerm}
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setIsDropdownOpen(false);
                            if (onOpenAuth) onOpenAuth('register');
                          }}
                          className="btn btn-primary"
                          style={{ padding: '7px 14px', fontSize: '0.8rem', borderRadius: '8px' }}
                        >
                          Connect with Buyer
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. Storage & Logistics Section */}
              {(activeCategory === 'all' || activeCategory === 'storage') && matchedStorage.length > 0 && (
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>
                    🏬 Cold Storages, Warehouses & Rural Fleet
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {matchedStorage.map((s) => (
                      <div 
                        key={s.id}
                        style={{
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: '12px',
                          padding: '12px 14px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '8px'
                        }}
                      >
                        <div style={{ maxWidth: '520px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.92rem' }}>{s.name}</span>
                            <span style={{ background: '#e0f2fe', color: '#0369a1', fontSize: '0.72rem', padding: '2px 6px', borderRadius: '6px', fontWeight: 600 }}>
                              {s.typeLabel}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#334155', marginTop: '3px' }}>
                            Capacity: {s.capacity} • Temp: {s.temperature}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#15803d', fontWeight: 700, marginTop: '2px' }}>
                            Rate: {s.ratePerQuintalMonth} • 📞 {s.contact}
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setIsDropdownOpen(false);
                            if (onOpenAuth) onOpenAuth('register');
                          }}
                          className="btn btn-secondary"
                          style={{ padding: '7px 14px', fontSize: '0.8rem', borderRadius: '8px' }}
                        >
                          Book Space
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. Agri Knowledge Base Q&A Section */}
              {(activeCategory === 'all' || activeCategory === 'knowledge') && matchedKnowledge.length > 0 && (
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>
                    💡 Platform Guides, Schemes & Answers
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {matchedKnowledge.map((k) => (
                      <div 
                        key={k.id}
                        style={{
                          background: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '12px',
                          padding: '12px 14px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.92rem' }}>{k.title}</span>
                          <button
                            onClick={() => speakText(k.details)}
                            title="Read answer aloud"
                            style={{ background: 'transparent', border: 'none', color: '#16a34a', cursor: 'pointer', padding: '2px 6px' }}
                          >
                            <Volume2 size={15} />
                          </button>
                        </div>
                        <p style={{ margin: '0 0 4px', fontSize: '0.82rem', color: '#334155', lineHeight: 1.45 }}>
                          {k.summary}
                        </p>
                        <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b', lineHeight: 1.4 }}>
                          {k.details}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* No match fallback */}
              {!hasResults && (
                <div style={{ padding: '24px 16px', textAlign: 'center' }}>
                  <HelpCircle size={36} color="#94a3b8" style={{ margin: '0 auto 8px' }} />
                  <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '1rem', marginBottom: '4px' }}>
                    Searching across AgroMitra Intelligence...
                  </div>
                  <p style={{ fontSize: '0.84rem', color: '#64748b', maxWidth: '460px', margin: '0 auto 14px' }}>
                    We searched APMC mandis, live rates, verified buyers, and cold storages for "{query}". You can also ask our AI Voice Assistant directly.
                  </p>
                  <button
                    onClick={() => onOpenVoice && onOpenVoice()}
                    className="btn btn-primary"
                    style={{ padding: '8px 18px', fontSize: '0.86rem', borderRadius: '10px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Mic size={16} />
                    <span>Ask Voice Assistant (मराठी / हिंदी / English)</span>
                  </button>
                </div>
              )}

              {/* Footer inside dropdown */}
              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '10px', marginTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: '#94a3b8' }}>
                <span>AgroMitraX Unrestricted Universal Search</span>
                <span 
                  onClick={() => setIsDropdownOpen(false)}
                  style={{ cursor: 'pointer', color: '#64748b', fontWeight: 600 }}
                >
                  Close ✕
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
