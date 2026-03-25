import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

// Using the Groq API key provided by the user for infinite knowledge
const GROQ_API_KEY = "gsk_YOUR_GROQ_API_KEY_HERE";

// ============================================================
//  Professional AI Brain — powered by Groq
// ============================================================
const ProAI = {
  name: 'Nova',

  // Main Gemini processing function
  async process(input) {
    const t = input.toLowerCase().trim();

    // Fast local responses for very basic prompts
    if (/\b(hello|hi|hey|good morning|good evening|good afternoon|greetings)\b/.test(t) && t.split(' ').length <= 3) {
      return this.getWelcome();
    }

    // Quick math overrides for speed
    const calc = this.calculate(t);
    if (calc) return calc;

    // Use Groq API for actual knowledge queries
    try {
      if (!GROQ_API_KEY) {
        throw new Error("No API Key");
      }

      const response = await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: 'You are Nova, an industry-level, highly professional AI voice assistant. Answer the following concisely and clearly, as it will be spoken aloud via text-to-speech. Keep answers to a maximum of 3-4 sentences unless more detail is absolutely necessary.' },
            { role: 'user', content: input }
          ]
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${GROQ_API_KEY}`
          }
        }
      );

      const reply = response.data?.choices?.[0]?.message?.content;
      if (reply) {
        // Strip markdown asterisks so it sounds good in speech synthesis
        return reply.replace(/\*/g, '').replace(/_/g, '').trim();
      }
      throw new Error("No response content from Groq.");

    } catch (err) {
      console.warn("Groq API failed, falling back to massive local brain:", err.message);
      return this.localFallback(t);
    }
  },

  // Completely offline fallback knowledge base if API runs out of credits
  localFallback(t) {
    if (/who are you|what are you|what can you do|your capabilities|about yourself/.test(t)) {
      return "I'm Nova, an industry-grade AI voice assistant. I can help you with writing, research, coding, science, business, health, and much more. Just ask anything.";
    }
    if (/how are you|how do you do/.test(t)) {
      return "All systems are running optimally. Thank you for asking. What can I assist you with today?";
    }

    if (/what.*time|current time|time is it|time now/.test(t)) {
      const now = new Date();
      return `The current time is ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}.`;
    }
    if (/what.*date|today.*date|what.*day|day today|today/.test(t)) {
      const now = new Date();
      return `Today is ${now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.`;
    }

    if (/percentage|percent/.test(t)) {
      const m = t.match(/(\d+\.?\d*)\s*%\s*of\s*(\d+\.?\d*)/);
      if (m) return `${m[1]}% of ${m[2]} = ${((parseFloat(m[1]) / 100) * parseFloat(m[2])).toFixed(2)}.`;
    }

    // Coding
    if (/what is python|about python/.test(t)) return "Python is a high-level programming language known for its clean syntax, heavily used in AI and data science.";
    if (/what is javascript/.test(t)) return "JavaScript is a lightweight, interpreted scripting language primarily used for web development.";
    if (/what is react/.test(t)) return "React is a JavaScript library developed by Meta for building user interfaces using a component-based architecture.";
    if (/what is ai|artificial intelligence/.test(t)) return "Artificial Intelligence is the simulation of human intelligence by computer systems, used in machine learning, NLP, and computer vision.";
    if (/api|restul/.test(t)) return "An API allows different software systems to communicate. REST APIs use HTTP methods to perform operations on resources.";

    // Science
    if (/gravity/.test(t)) return "Gravity is a fundamental force of nature that attracts objects with mass toward each other.";
    if (/speed of light/.test(t)) return "The speed of light in a vacuum is exactly 299,792,458 meters per second.";
    if (/black hole/.test(t)) return "A black hole is a region of spacetime where gravity is too strong for anything, even light, to escape.";
    if (/dna|genetics/.test(t)) return "DNA is the double-helix molecule that carries genetic information in living organisms.";

    // Business & General
    if (/inflation/.test(t)) return "Inflation is the rate at which the general price level of goods and services rises over time, reducing purchasing power.";
    if (/cryptocurrency|bitcoin/.test(t)) return "Cryptocurrency is a digital currency secured by cryptography operating on decentralized blockchain networks.";
    if (/capital of(.*)/.test(t)) {
      if (t.includes('madagascar')) return "The capital of Madagascar is Antananarivo.";
      if (t.includes('india')) return "The capital of India is New Delhi.";
      if (t.includes('usa') || t.includes('america')) return "The capital of the United States is Washington D.C.";
    }

    // Default
    return `I can assist you with that. Could you provide more detail? I'm equipped to handle topics like technology, science, mathematics, business, and health, but my live internet connection currently has limited API credits.`;
  },

  calculate(text) {
    let m;
    m = text.match(/(\d+\.?\d*)\s*(?:\+|plus)\s*(\d+\.?\d*)/);
    if (m) return `${m[1]} + ${m[2]} = ${parseFloat(m[1]) + parseFloat(m[2])}.`;
    m = text.match(/(\d+\.?\d*)\s*(?:minus|-)\s*(\d+\.?\d*)/);
    if (m) return `${m[1]} - ${m[2]} = ${parseFloat(m[1]) - parseFloat(m[2])}.`;
    m = text.match(/(\d+\.?\d*)\s*(?:times|×|\*|multiplied by)\s*(\d+\.?\d*)/);
    if (m) return `${m[1]} × ${m[2]} = ${parseFloat(m[1]) * parseFloat(m[2])}.`;
    m = text.match(/(\d+\.?\d*)\s*(?:divided by|÷|\/)\s*(\d+\.?\d*)/);
    if (m) {
      if (parseFloat(m[2]) === 0) return "Division by zero is undefined.";
      return `${m[1]} ÷ ${m[2]} = ${(parseFloat(m[1]) / parseFloat(m[2])).toFixed(6).replace(/\.?0+$/, '')}.`;
    }
    m = text.match(/(\d+\.?\d*)\s*(?:\^|raised to(?: the power of)?)\s*(\d+\.?\d*)/);
    if (m) return `${m[1]} ^ ${m[2]} = ${Math.pow(parseFloat(m[1]), parseFloat(m[2]))}.`;
    return null;
  },

  getWelcome() {
    const now = new Date().getHours();
    const t = now < 12 ? 'Good morning' : now < 17 ? 'Good afternoon' : 'Good evening';
    return `${t}. I'm Nova, your AI assistant. I'm ready to help you with research, analysis, coding, science, business, health, and much more. Please go ahead and ask anything.`;
  }
};

// ============================================================
//  Inject CSS
// ============================================================
const injectCSS = () => {
  if (document.getElementById('nova-styles')) return;
  const style = document.createElement('style');
  style.id = 'nova-styles';
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', sans-serif; background: #0d1117; overflow: hidden; height: 100vh; width: 100vw; }

    /* ---- Premium Gradient background ---- */
    .bg-canvas {
      position: fixed; inset: 0; z-index: 0; overflow: hidden;
      background: 
        radial-gradient(circle at 0% 0%, rgba(124, 58, 237, 0.45) 0%, transparent 40%),
        radial-gradient(circle at 100% 0%, rgba(14, 165, 233, 0.45) 0%, transparent 40%),
        radial-gradient(circle at 50% 100%, rgba(236, 72, 153, 0.3) 0%, transparent 50%);
      background-color: #0d1117;
    }
    .star-dot {
      position: absolute; border-radius: 50%; background: #fff;
      animation: star-twinkle linear infinite;
    }
    @keyframes star-twinkle {
      0%, 100% { opacity: 0.05; }
      50% { opacity: 0.7; }
    }
    /* Deep glow behind orb */
    .orb-glow-bg {
      position: absolute;
      width: 600px; height: 600px;
      top: 50%; left: 50%;
      transform: translate(-50%, -50%);
      border-radius: 50%;
      background: radial-gradient(circle, rgba(0,120,255,0.12) 0%, transparent 70%);
      animation: glow-breath 4s ease-in-out infinite;
      pointer-events: none;
    }
    @keyframes glow-breath {
      0%, 100% { opacity: 0.6; transform: translate(-50%, -50%) scale(1); }
      50% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
    }

    /* ---- App layout ---- */
    .app {
      position: relative; z-index: 1; height: 100vh;
      display: flex; flex-direction: column;
      align-items: center; justify-content: space-between;
      padding: 18px 20px 16px;
    }

    /* ---- Header ---- */
    .header {
      display: flex; align-items: center; gap: 14px;
      padding: 9px 22px;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.09);
      border-radius: 40px;
      backdrop-filter: blur(16px);
    }
    .header-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: #00d4ff;
      box-shadow: 0 0 8px #00d4ff;
      animation: dot-pulse 2s ease-in-out infinite;
    }
    @keyframes dot-pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
    .header-title {
      font-size: 0.95rem; font-weight: 700; letter-spacing: 4px;
      color: #fff; text-transform: uppercase;
    }
    .header-status {
      font-size: 0.65rem; font-weight: 600; letter-spacing: 1.5px;
      padding: 3px 11px; border-radius: 20px; text-transform: uppercase;
      transition: all 0.3s ease;
    }
    .header-status.idle      { color: #00d4ff;  background: rgba(0,212,255,0.1);  border: 1px solid rgba(0,212,255,0.3); }
    .header-status.listening { color: #00ff9d;  background: rgba(0,255,157,0.1); border: 1px solid rgba(0,255,157,0.35); }
    .header-status.speaking  { color: #a78bfa;  background: rgba(167,139,250,0.1);border: 1px solid rgba(167,139,250,0.35); }
    .header-status.thinking  { color: #fbbf24;  background: rgba(251,191,36,0.1); border: 1px solid rgba(251,191,36,0.3); }

    /* ============================================
       ORB — matches reference image exactly
       Concentric dotted/line rings + blue sphere
       ============================================ */
    .orb-section {
      flex: 1; display: flex; align-items: center; justify-content: center;
      position: relative;
    }
    .orb-scene {
      position: relative;
      width: 380px; height: 380px;
      display: flex; align-items: center; justify-content: center;
    }

    /* Concentric wave rings (sonar style like reference image) */
    .wave-ring {
      position: absolute; border-radius: 50%;
      border: 3px solid rgba(0, 180, 255, 0.45);
      animation: sonar-ring 3s ease-out infinite;
      opacity: 0;
    }
    .wave-ring.r1 { width: 220px; height: 220px; animation-delay: 0s; }
    .wave-ring.r2 { width: 280px; height: 280px; animation-delay: 0.75s; }
    .wave-ring.r3 { width: 340px; height: 340px; animation-delay: 1.5s; }
    .wave-ring.r4 { width: 400px; height: 400px; animation-delay: 2.25s; }

    @keyframes sonar-ring {
      0%   { opacity: 0;   transform: scale(0.85); border-width: 4px; }
      20%  { opacity: 0.8; border-width: 3px; }
      100% { opacity: 0;   transform: scale(1.25); border-width: 1px; }
    }

    /* Faster rings when active */
    .orb-scene.listening .wave-ring,
    .orb-scene.speaking .wave-ring {
      animation-duration: 1.5s;
    }
    .orb-scene.listening .wave-ring { border-color: rgba(0, 255, 157, 0.6); }
    .orb-scene.speaking  .wave-ring { border-color: rgba(167, 139, 250, 0.6); }

    /* Dotted accent ring (like the reference image) */
    .wave-ring.dotted {
      border-style: dotted;
      border-color: rgba(0, 180, 255, 0.6);
      border-width: 4px;
    }
    .wave-ring.dotted.r2 { animation-delay: 1.1s; }
    .wave-ring.dotted.r3 { animation-delay: 1.8s; }

    /* The main sphere */
    .orb-sphere {
      width: 180px; height: 180px;
      border-radius: 50%;
      position: relative;
      z-index: 5;
      cursor: pointer;
      transition: transform 0.3s ease;
    }
    .orb-sphere:hover { transform: scale(1.04); }

    .orb-sphere-inner {
      width: 100%; height: 100%;
      border-radius: 50%;
      background: radial-gradient(circle at 38% 32%, #60c8ff 0%, #1a78e8 30%, #0a40b0 60%, #040e2a 100%);
      box-shadow:
        0 0 0 1.5px rgba(0,140,255,0.3),
        0 0 30px rgba(0,120,255,0.6),
        0 0 70px rgba(0,100,255,0.3),
        0 0 120px rgba(0,80,255,0.15),
        inset 0 0 40px rgba(0,0,60,0.5),
        inset 0 -20px 40px rgba(0,0,80,0.6);
      display: flex; align-items: center; justify-content: center;
      position: relative; overflow: hidden;
      animation: sphere-breathe 4s ease-in-out infinite;
    }
    @keyframes sphere-breathe {
      0%,100% {
        box-shadow: 0 0 0 1.5px rgba(0,140,255,0.3), 0 0 30px rgba(0,120,255,0.6),
          0 0 70px rgba(0,100,255,0.3), inset 0 0 40px rgba(0,0,60,0.5);
      }
      50% {
        box-shadow: 0 0 0 1.5px rgba(0,180,255,0.5), 0 0 50px rgba(0,160,255,0.8),
          0 0 100px rgba(0,120,255,0.45), inset 0 0 50px rgba(0,0,80,0.5);
      }
    }
    .orb-sphere-inner.listening {
      background: radial-gradient(circle at 38% 32%, #80ffce 0%, #00cc7a 30%, #006640 60%, #000e07 100%);
      box-shadow: 0 0 0 1.5px rgba(0,255,157,0.4), 0 0 40px rgba(0,220,120,0.7),
        0 0 90px rgba(0,180,100,0.4), inset 0 0 40px rgba(0,20,10,0.5);
      animation: sphere-listen 1s ease-in-out infinite;
    }
    @keyframes sphere-listen {
      0%,100% { transform: scale(1); }
      50% { transform: scale(1.03); }
    }
    .orb-sphere-inner.speaking {
      background: radial-gradient(circle at 38% 32%, #c4a3ff 0%, #7c3aed 30%, #3d1070 60%, #0a0418 100%);
      box-shadow: 0 0 0 1.5px rgba(167,139,250,0.5), 0 0 40px rgba(124,58,237,0.7),
        0 0 90px rgba(100,40,200,0.4), inset 0 0 40px rgba(10,4,24,0.5);
      animation: sphere-speak 0.7s ease-in-out infinite;
    }
    @keyframes sphere-speak {
      0%,100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }
    .orb-sphere-inner.thinking {
      background: radial-gradient(circle at 38% 32%, #fde68a 0%, #f59e0b 30%, #7a4a00 60%, #150c00 100%);
      box-shadow: 0 0 0 1.5px rgba(251,191,36,0.4), 0 0 40px rgba(245,158,11,0.6),
        0 0 80px rgba(200,120,0,0.3), inset 0 0 40px rgba(20,12,0,0.5);
      animation: sphere-think 2s ease-in-out infinite;
    }
    @keyframes sphere-think {
      0%,100% { transform: scale(1) rotate(0deg); }
      50% { transform: scale(1.02) rotate(1.5deg); }
    }

    /* Specular highlight */
    .orb-shine {
      position: absolute; top: 12%; left: 16%;
      width: 38%; height: 32%;
      background: radial-gradient(ellipse, rgba(255,255,255,0.45) 0%, transparent 70%);
      border-radius: 50%;
      pointer-events: none;
    }

    /* Sound wave bars inside sphere */
    .orb-waveform {
      display: flex; align-items: center; gap: 4px; height: 56px;
    }
    .orb-waveform .wv {
      width: 4px; border-radius: 2px;
      background: rgba(255,255,255,0.85);
      height: 5px;
      transform-origin: center;
    }
    .orb-waveform.active .wv { animation: wv-bounce 0.5s ease-in-out infinite alternate; }
    .orb-waveform.active .wv:nth-child(1) { animation-duration: 0.40s; animation-delay: 0.00s; }
    .orb-waveform.active .wv:nth-child(2) { animation-duration: 0.55s; animation-delay: 0.07s; }
    .orb-waveform.active .wv:nth-child(3) { animation-duration: 0.45s; animation-delay: 0.13s; }
    .orb-waveform.active .wv:nth-child(4) { animation-duration: 0.60s; animation-delay: 0.04s; }
    .orb-waveform.active .wv:nth-child(5) { animation-duration: 0.42s; animation-delay: 0.10s; }
    .orb-waveform.active .wv:nth-child(6) { animation-duration: 0.52s; animation-delay: 0.08s; }
    .orb-waveform.active .wv:nth-child(7) { animation-duration: 0.47s; animation-delay: 0.03s; }
    @keyframes wv-bounce {
      from { height: 5px;  }
      to   { height: 48px; }
    }

    .orb-status-label {
      margin-top: 22px;
      text-align: center;
      font-size: 0.78rem;
      font-weight: 500;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: rgba(255,255,255,0.45);
    }

    /* ---- Chat area ---- */
    .chat-area {
      width: 100%; max-width: 650px;
      max-height: 195px;
      overflow-y: auto;
      padding: 2px 4px 8px;
      scrollbar-width: none;
    }
    .chat-area::-webkit-scrollbar { display: none; }

    .msg { display: flex; margin-bottom: 9px; animation: msg-in 0.3s ease both; }
    @keyframes msg-in {
      from { opacity: 0; transform: translateY(8px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .msg.ai   { justify-content: flex-start; }
    .msg.user { justify-content: flex-end; }
    .msg-bubble {
      max-width: 78%; padding: 11px 16px; border-radius: 18px;
      font-size: 0.9rem; line-height: 1.55; font-weight: 400;
    }
    .msg.ai   .msg-bubble { background: rgba(0,140,255,0.12); border: 1px solid rgba(0,140,255,0.22); color: #cce6ff; border-bottom-left-radius: 4px; }
    .msg.user .msg-bubble { background: rgba(167,139,250,0.15); border: 1px solid rgba(167,139,250,0.28); color: #ede9fe; border-bottom-right-radius: 4px; }

    /* ---- Input bar ---- */
    .input-row {
      width: 100%; max-width: 650px;
      display: flex; gap: 10px;
      padding: 8px 8px 8px 20px;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 50px;
      backdrop-filter: blur(20px);
    }
    .input-row input {
      flex: 1; background: transparent; border: none; outline: none;
      font-family: 'Inter', sans-serif;
      font-size: 0.92rem; font-weight: 400; color: #e2e8f0;
    }
    .input-row input::placeholder { color: rgba(255,255,255,0.3); }
    .icon-btn {
      width: 42px; height: 42px; border-radius: 50%; border: none;
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      font-size: 1.1rem; transition: all 0.2s ease; flex-shrink: 0;
    }
    .icon-btn.mic-off { background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.12); }
    .icon-btn.mic-on  { background: linear-gradient(135deg, #00cc7a, #00994f); box-shadow: 0 0 14px rgba(0,204,122,0.5); }
    .icon-btn.send    { background: linear-gradient(135deg, #0090ff, #5b4fff); box-shadow: 0 0 12px rgba(0,144,255,0.4); }
    .icon-btn:hover   { transform: scale(1.1); }
    .icon-btn:active  { transform: scale(0.94); }

    .footer-hint {
      text-align: center; margin-top: 7px;
      font-size: 0.67rem; font-weight: 500; letter-spacing: 0.5px;
      color: rgba(255,255,255,0.2);
    }
  `;
  document.head.appendChild(style);
};

// ============================================================
//  Floating Stars
// ============================================================
function Stars() {
  const stars = Array.from({ length: 90 }, (_, i) => ({
    id: i,
    size: Math.random() * 2 + 0.5,
    top: Math.random() * 100,
    left: Math.random() * 100,
    dur: Math.random() * 5 + 3,
    delay: Math.random() * 6,
  }));
  return (
    <div className="bg-canvas">
      <div className="orb-glow-bg" />
      {stars.map(s => (
        <div key={s.id} className="star-dot" style={{
          width: s.size, height: s.size,
          top: `${s.top}%`, left: `${s.left}%`,
          animationDuration: `${s.dur}s`, animationDelay: `${s.delay}s`,
        }} />
      ))}
    </div>
  );
}

// ============================================================
//  Main App
// ============================================================
export default function App() {
  const [orbState, setOrbState] = useState('idle');
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');

  const synthRef = useRef(null);
  const recRef = useRef(null);
  const chatEndRef = useRef(null);
  const isSpeakingRef = useRef(false);
  const isProcessingRef = useRef(false);
  const autoModeRef = useRef(true);
  const autoQRef = useRef(null);
  const utteranceRef = useRef(null);

  const scrollBottom = () => setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);

  // ---- startListening ----
  const startListening = useCallback(() => {
    if (!recRef.current || isSpeakingRef.current || isProcessingRef.current) return;
    try { recRef.current.start(); } catch (_) { }
  }, []);

  // ---- speak ----
  const speak = useCallback((text) => {
    if (!synthRef.current) return;
    synthRef.current.cancel();
    const u = new SpeechSynthesisUtterance(text);
    utteranceRef.current = u; // Keep a reference to prevent garbage collection mid-sentence
    u.rate = 0.95;
    u.pitch = 1.0;
    u.volume = 1;
    const voices = synthRef.current.getVoices();
    const v = voices.find(v => /zira|aria|google us|samantha|karen/i.test(v.name));
    if (v) u.voice = v;

    // Fallback if browser blocks autocomplete speech API without user interaction
    let autoplayFallback = setTimeout(() => {
      if (!isSpeakingRef.current && autoModeRef.current) {
        setOrbState('idle');
        startListening();
      }
    }, 2500);

    u.onstart = () => {
      clearTimeout(autoplayFallback);
      isSpeakingRef.current = true;
      setOrbState('speaking');
      try { recRef.current?.abort(); } catch (_) { }
    };
    u.onend = () => {
      isSpeakingRef.current = false;
      if (autoModeRef.current) setTimeout(() => startListening(), 500);
      else setOrbState('idle');
    };
    u.onerror = () => {
      clearTimeout(autoplayFallback);
      isSpeakingRef.current = false;
      if (autoModeRef.current) setTimeout(() => startListening(), 500);
      else setOrbState('idle');
    };
    synthRef.current.speak(u);
  }, [startListening]);

  // ---- handleMessage ----
  const handleMessage = useCallback(async (text) => {
    if (!text || isProcessingRef.current) return;
    isProcessingRef.current = true;
    clearTimeout(autoQRef.current);
    setMessages(p => [...p, { id: Date.now(), type: 'user', text }]);
    setOrbState('thinking');

    try {
      // Connect to OpenAI API via local processing first since user explicitly requested it
      const reply = await ProAI.process(text);
      setMessages(p => [...p, { id: Date.now() + 1, type: 'ai', text: reply }]);
      isProcessingRef.current = false;
      scrollBottom();
      speak(reply);
    } catch (error) {
      console.error('Error fetching from AI:', error);
      // Fallback
      setMessages(p => [...p, { id: Date.now() + 1, type: 'ai', text: "I'm sorry, I'm experiencing an error connecting to my servers." }]);
      isProcessingRef.current = false;
      scrollBottom();
      speak("I'm sorry, I'm experiencing an error connecting to my servers.");
    }
  }, [speak]);

  // ---- toggleMic ----
  const toggleMic = useCallback(() => {
    if (orbState === 'listening') {
      autoModeRef.current = false;
      try { recRef.current?.abort(); } catch (_) { }
      setOrbState('idle');
    } else {
      autoModeRef.current = true;
      startListening();
    }
  }, [orbState, startListening]);

  // ---- send text ----
  const handleSend = useCallback(() => {
    const t = inputText.trim();
    if (t) { setInputText(''); handleMessage(t); }
  }, [inputText, handleMessage]);

  // ---- init ----
  useEffect(() => {
    injectCSS();
    synthRef.current = window.speechSynthesis;

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      const rec = new SR();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';
      rec.onstart = () => setOrbState('listening');
      rec.onresult = (e) => {
        const t = e.results[0][0].transcript.trim();
        if (t.length > 1) handleMessage(t);
      };
      rec.onend = () => {
        if (!isSpeakingRef.current && !isProcessingRef.current && autoModeRef.current) {
          setTimeout(() => startListening(), 500);
        } else if (!isSpeakingRef.current && !isProcessingRef.current) {
          setOrbState('idle');
        }
      };
      rec.onerror = (e) => {
        if (e.error === 'no-speech' && autoModeRef.current) setTimeout(() => startListening(), 700);
        else setOrbState('idle');
      };
      recRef.current = rec;
    }

    const welcome = ProAI.getWelcome();
    setTimeout(() => {
      setMessages([{ id: 1, type: 'ai', text: welcome }]);
      speak(welcome);
    }, 700);

    return () => {
      try { recRef.current?.abort(); } catch (_) { }
      synthRef.current?.cancel();
    };
  }, [speak, handleMessage, startListening]);

  const isActive = orbState === 'listening' || orbState === 'speaking';
  const statusMap = { idle: 'Ready', listening: 'Listening', speaking: 'Speaking', thinking: 'Processing' };

  return (
    <div className="app">
      <Stars />

      {/* HEADER */}
      <div className="header">
        <div className="header-dot" />
        <span className="header-title">Nova AI</span>
        <span className={`header-status ${orbState}`}>{statusMap[orbState]}</span>
      </div>

      {/* ORB */}
      <div className="orb-section">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className={`orb-scene ${orbState}`}>
            {/* Concentric sonar rings */}
            <div className="wave-ring r1" />
            <div className="wave-ring r2" />
            <div className="wave-ring r3" />
            <div className="wave-ring r4" />
            {/* Dotted accent rings */}
            <div className="wave-ring dotted r2" />
            <div className="wave-ring dotted r3" />

            {/* Sphere */}
            <div className="orb-sphere" onClick={toggleMic}>
              <div className={`orb-sphere-inner ${orbState}`}>
                <div className="orb-shine" />
                <div className={`orb-waveform ${isActive ? 'active' : ''}`}>
                  {[1, 2, 3, 4, 5, 6, 7].map(i => <div key={i} className="wv" />)}
                </div>
              </div>
            </div>
          </div>

          <div className="orb-status-label">
            {orbState === 'idle' && 'Tap to activate · Auto-listening on'}
            {orbState === 'listening' && '· Listening ·'}
            {orbState === 'speaking' && '· Nova is speaking ·'}
            {orbState === 'thinking' && '· Processing your request ·'}
          </div>
        </div>
      </div>

      {/* BOTTOM */}
      <div style={{ width: '100%', maxWidth: '650px' }}>
        <div className="chat-area">
          {messages.map(m => (
            <div key={m.id} className={`msg ${m.type}`}>
              <div className="msg-bubble">{m.text}</div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        <div className="input-row">
          <button className={`icon-btn ${orbState === 'listening' ? 'mic-on' : 'mic-off'}`} onClick={toggleMic}>
            {orbState === 'listening' ? '🎙️' : '🎤'}
          </button>
          <input
            type="text"
            placeholder="Ask anything..."
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
          />
          <button className="icon-btn send" onClick={handleSend}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>
        <p className="footer-hint">Voice input active · Speak naturally for best results</p>
      </div>
    </div>
  );
}