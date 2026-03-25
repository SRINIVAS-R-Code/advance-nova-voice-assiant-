// ============================================================
//  Professional Nova AI (Static HTML Version)
// ============================================================
const API_URL = 'http://localhost:8000/api';
const GROQ_API_KEY = "gsk_YOUR_GROQ_API_KEY_HERE";



// ---- Floating Stars background ----
(function() {
  const container = document.getElementById('stars');
  for (let i = 0; i < 90; i++) {
    const s = document.createElement('div');
    s.className = 'star-dot';
    const size = Math.random() * 2 + 0.5;
    s.style.cssText = `
      width:${size}px; height:${size}px;
      top:${Math.random()*100}%; left:${Math.random()*100}%;
      animation-duration:${Math.random()*5+3}s;
      animation-delay:${Math.random()*6}s;
    `;
    container.appendChild(s);
  }
})();

// ============================================================
//  Professional AI Brain — powered by Groq
// ============================================================
const ProAI = {
  getWelcome() {
    return "Hello. I'm Nova, your AI assistant. I'm ready to help you with research, analysis, coding, science, business, health, and much more. Please go ahead and ask anything.";
  },

  async process(input) {
    const t = input.toLowerCase().trim();

    // Fast local responses for very basic prompts
    if (/\b(hello|hi|hey|good morning|good evening|good afternoon|greetings)\b/.test(t) && t.split(' ').length <= 3) {
      return this.getWelcome();
    }
    
    // Quick math overrides for speed
    if (/percentage/.test(t)) {
      const m = t.match(/(\d+\.?\d*)\s*%\s*of\s*(\d+\.?\d*)/);
      if (m) return `${m[1]}% of ${m[2]} = ${((parseFloat(m[1]) / 100) * parseFloat(m[2])).toFixed(2)}.`;
    }
    let m = t.match(/(\d+\.?\d*)\s*(?:\+|plus)\s*(\d+\.?\d*)/);
    if (m) return `${m[1]} + ${m[2]} = ${parseFloat(m[1]) + parseFloat(m[2])}.`;

    // Use Groq API for all actual knowledge queries!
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
      if(t.includes('madagascar')) return "The capital of Madagascar is Antananarivo.";
      if(t.includes('india')) return "The capital of India is New Delhi.";
      if(t.includes('usa') || t.includes('america')) return "The capital of the United States is Washington D.C.";
    }

    // Default
    return `I can assist you with that. Could you provide more detail? I'm equipped to handle topics like technology, science, mathematics, business, and health, but my live internet connection currently has limited API credits.`;
  }
};

// ============================================================
//  State & Variables
// ============================================================
let orbState = 'idle'; // idle | listening | speaking | thinking
let recognition = null;
let synth = window.speechSynthesis;
let isProcessing = false;
let isSpeaking = false;
let autoMode = true;

// DOM refs
const statusBadge = document.getElementById('statusBadge');
const orbScene    = document.getElementById('orbScene');
const orbInner    = document.getElementById('orbInner');
const waveform    = document.getElementById('waveform');
const orbLabel    = document.getElementById('orbLabel');
const micBtn      = document.getElementById('micBtn');
const chatArea    = document.getElementById('chatArea');
const chatEnd     = document.getElementById('chatEnd');
const textInput   = document.getElementById('textInput');

// ============================================================
//  State Management
// ============================================================
function setState(state) {
  orbState = state;
  orbScene.className = `orb-scene ${state}`;
  orbInner.className = `orb-sphere-inner ${state}`;
  
  const isActive = (state === 'listening' || state === 'speaking');
  waveform.className = `orb-waveform ${isActive ? 'active' : ''}`;
  
  const statusMap = { idle: 'Ready', listening: 'Listening', speaking: 'Speaking', thinking: 'Processing' };
  statusBadge.textContent = statusMap[state] || 'Ready';
  statusBadge.className = `header-status ${state}`;
  
  const labelMap = {
    idle: 'Tap to activate · Auto-listening on',
    listening: '· Listening ·',
    speaking: '· Nova is speaking ·',
    thinking: '· Processing your request ·'
  };
  orbLabel.innerHTML = labelMap[state] || labelMap.idle;
  
  micBtn.className = `icon-btn ${state === 'listening' ? 'mic-on' : 'mic-off'}`;
  micBtn.innerHTML = state === 'listening' ? '🎙️' : '🎤';
}

// ============================================================
//  Chat Bubbles
// ============================================================
function addBubble(type, text) {
  const div = document.createElement('div');
  div.className = `msg ${type}`;
  div.innerHTML = `<div class="msg-bubble">${text}</div>`;
  chatArea.insertBefore(div, chatEnd);
  setTimeout(() => chatEnd.scrollIntoView({ behavior: 'smooth' }), 80);
}

// ============================================================
//  Speech Synthesis (Speak)
// ============================================================
let currentUtterance = null;

function speak(text) {
  if (!synth) return;
  synth.cancel();
  
  currentUtterance = new SpeechSynthesisUtterance(text); // Global ref to prevent GC
  const u = currentUtterance;
  u.rate = 0.95; u.pitch = 1.0; u.volume = 1;

  const voices = synth.getVoices();
  const v = voices.find(vo => /zira|aria|google us|samantha/i.test(vo.name));
  if (v) u.voice = v;

  // Fallback if browser blocks autocomplete speech API without user interaction
  let autoplayFallback = setTimeout(() => {
    if (!isSpeaking && autoMode) {
       setState('idle');
       startListening();
    }
  }, 2500);

  u.onstart = () => {
    clearTimeout(autoplayFallback);
    isSpeaking = true;
    setState('speaking');
    try { recognition?.abort(); } catch(_) {}
  };
  u.onend = () => {
    isSpeaking = false;
    if (autoMode) setTimeout(() => startListening(), 500);
    else setState('idle');
  };
  u.onerror = () => { 
    clearTimeout(autoplayFallback);
    isSpeaking = false; 
    if (autoMode) setTimeout(() => startListening(), 500);
    else setState('idle');
  };
  synth.speak(u);
}

// ============================================================
//  API Call / Handle Response
// ============================================================
async function handleMessage(text) {
  if (!text || isProcessing) return;
  isProcessing = true;
  addBubble('user', text);
  setState('thinking');

  try {
    const reply = await ProAI.process(text);
    addBubble('ai', reply);
    isProcessing = false;
    speak(reply);
  } catch (err) {
    console.warn('Error fetching from AI:', err.message);
    const reply = "I'm sorry, I'm experiencing an error connecting to my servers.";
    addBubble('ai', reply);
    isProcessing = false;
    speak(reply);
  }
}

// ============================================================
//  Speech Recognition
// ============================================================
function buildRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const rec = new SR();
  rec.continuous = false;
  rec.interimResults = false;
  rec.lang = 'en-US';

  rec.onstart = () => setState('listening');

  rec.onresult = (e) => {
    const t = e.results[0][0].transcript.trim();
    if (t.length > 1) handleMessage(t);
  };

  rec.onend = () => {
    if (!isSpeaking && !isProcessing && autoMode) {
      setTimeout(() => startListening(), 500);
    } else if (!isSpeaking && !isProcessing) {
      setState('idle');
    }
  };

  rec.onerror = (e) => {
    if (e.error === 'no-speech' && autoMode) setTimeout(() => startListening(), 700);
    else setState('idle');
  };
  return rec;
}

function startListening() {
  if (!recognition || isSpeaking || isProcessing) return;
  try { recognition.start(); } catch(_) {}
}

function stopListening() {
  try { recognition?.abort(); } catch(_) {}
  setState('idle');
}

// ============================================================
//  UI Controls
// ============================================================
window.toggleMic = function() {
  if (orbState === 'listening') {
    autoMode = false;
    stopListening();
  } else {
    autoMode = true;
    startListening();
  }
};

window.sendText = function() {
  const val = textInput.value.trim();
  if (val) { textInput.value = ''; handleMessage(val); }
};

// ============================================================
//  Init
// ============================================================
recognition = buildRecognition();

setTimeout(() => {
  const welcome = ProAI.getWelcome();
  addBubble('ai', welcome);
  speak(welcome);
}, 700);