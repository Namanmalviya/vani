// src/pages/TranslatePage.js — Live gesture translation UI
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp, actions } from '../context/AppContext';
import { useGestureDetection } from '../hooks/useGestureDetection';
import { useSpeech } from '../hooks/useSpeech';
import Practice from './practice';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export default function TranslatePage() {
  const { state, dispatch } = useApp();
  const { speak, startListening, stopListening, isListening, transcript, recognitionSupported } = useSpeech();

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [mode, setMode] = useState('gesture'); // 'gesture' | 'speech'
  const [wordBuffer, setWordBuffer] = useState([]);
  const [lastSpoken, setLastSpoken] = useState('');
  const [translating, setTranslating] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [autoSpeak, setAutoSpeak] = useState(true);

  // Gesture detection hook
  const { isInitialized, handDetected, fps } = useGestureDetection({
    videoRef,
    canvasRef,
    enabled: mode === 'gesture' && state.isRecording,
  });

  // ── Start webcam ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (mode !== 'gesture') return;

    let stream = null;

navigator.mediaDevices.getUserMedia({
  video: { width: 640, height: 480, facingMode: 'user' }
})
.then((s) => {
  stream = s;

  if (videoRef.current) {
    videoRef.current.srcObject = s;

    videoRef.current.onloadedmetadata = () => {
      videoRef.current.play().catch(err => {
        console.warn("Play error:", err);
      });
    };
  }

  setCameraError(null);
})
.catch((err) => {
  setCameraError('Camera access denied. Using demo mode.');
  console.warn('Camera error:', err);
});
    return () => { stream?.getTracks().forEach(t => t.stop()); };
  }, [mode]);

  // ── Accumulate gestures into sentence ────────────────────────────────────
  useEffect(() => {
    const gesture = state.currentGesture;
    if (!gesture || !state.isRecording) return;

    const word = gesture.gesture;
    if (word && word !== 'none') {
      setWordBuffer(prev => {
        // Avoid consecutive duplicates
        if (prev[prev.length - 1] === word) return prev;
        return [...prev.slice(-10), word];
      });
    }
  }, [state.currentGesture, state.isRecording]);

  // ── Auto-build sentence from buffer ──────────────────────────────────────
  useEffect(() => {
    if (wordBuffer.length === 0) return;

    const buildTimeout = setTimeout(async () => {
      try {
        const res = await fetch(`${API_URL}/api/predict/sentence`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ words: wordBuffer }),
        });
        const data = await res.json();
        const sentence = data.sentence || wordBuffer.join(' ');
        dispatch(actions.setSentence(sentence));

        // Auto-translate to Hindi
        if (state.targetLanguage !== state.language) {
          translateText(sentence);
        }

        // Auto-speak
        if (autoSpeak && sentence !== lastSpoken) {
          speak(sentence);
          setLastSpoken(sentence);
        }
      } catch {
        const fallback = wordBuffer.map(w => w.replace(/_/g, ' ')).join(' ') + '.';
        dispatch(actions.setSentence(fallback));
      }
    }, 2000);

    return () => clearTimeout(buildTimeout);
  }, [wordBuffer]);

  // ── Translate to target language ──────────────────────────────────────────
  const translateText = useCallback(async (text) => {
    if (!text) return;
    setTranslating(true);
    try {
      const res = await fetch(`${API_URL}/api/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, source_lang: state.language, target_lang: state.targetLanguage }),
      });
      const data = await res.json();
      dispatch(actions.setTranslation(data.translated || text));
    } catch {
      dispatch(actions.setTranslation('[Translation unavailable]'));
    }
    setTranslating(false);
  }, [state.language, state.targetLanguage, dispatch]);

  // ── Speech-to-text handler ────────────────────────────────────────────────
  const handleSpeechResult = useCallback((text) => {
    dispatch(actions.setSentence(text));
    if (state.targetLanguage !== state.language) translateText(text);
  }, [dispatch, state.language, state.targetLanguage, translateText]);

  const toggleRecording = () => {
    if (mode === 'speech') {
      isListening ? stopListening() : startListening(handleSpeechResult, state.language);
    } else {
      if (state.isRecording) {
        dispatch(actions.setRecording(false));
      } else {
        dispatch(actions.clearSession());
        setWordBuffer([]);
        dispatch(actions.setRecording(true));
      }
    }
  };

  const clearAll = () => {
    dispatch(actions.clearSession());
    setWordBuffer([]);
  };

  const speakNow = () => speak(state.currentSentence);

  const isActive = mode === 'speech' ? isListening : state.isRecording;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="page-wrapper pt-24 pb-12 px-4 md:px-6"
    >
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="font-display font-black text-3xl md:text-4xl gradient-text mb-2">
            LIVE TRANSLATION
          </h1>
          <p className="text-white/50 text-sm font-mono">
            Gesture → Text → Speech · Real-time AI pipeline
          </p>
        </div>

        {/* Mode toggle */}
        <div className="flex justify-center mb-8">
          <div className="glass-card p-1 flex gap-1 rounded-xl">
            {['gesture', 'speech'].map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); dispatch(actions.setRecording(false)); }}
                className={`px-6 py-2 rounded-lg text-sm font-display font-semibold uppercase tracking-widest transition-all duration-200 ${
                  mode === m
                    ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/50 shadow-neon-blue'
                    : 'text-white/40 hover:text-white/70'
                }`}
              >
                {m === 'gesture' ? '🤟 Gesture' : '🎤 Speech'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">

          {/* ── Left: Camera / Input ──────────────────────────────────────── */}
          <div className="space-y-4">
            {mode === 'gesture' ? (
              <div className="webcam-container aspect-video relative bg-dark-800 scan-lines">
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover mirror"
                  style={{ transform: 'scaleX(-1)' }}
                  playsInline
                  muted
                />
                <canvas
                  ref={canvasRef}
                  className="landmark-canvas"
                  width={640}
                  height={480}
                />

                {/* Status overlays */}
                <div className="absolute top-4 right-4 space-y-2 z-20">
                  <HUDPill label="FPS" value={fps} color={fps > 20 ? 'cyan' : 'orange'} />
                  <HUDPill label="HAND" value={handDetected ? 'DETECTED' : 'SEARCHING'} color={handDetected ? 'green' : 'gray'} />
                </div>

                {/* Camera error */}
                {cameraError && (
                  <div className="absolute inset-0 flex items-center justify-center z-20 bg-dark-900/70">
                    <div className="text-center p-6">
                      <div className="text-4xl mb-3">📷</div>
                      <p className="text-yellow-400 text-sm font-mono">{cameraError}</p>
                      <p className="text-white/40 text-xs mt-2">Running in demo mode</p>
                    </div>
                  </div>
                )}

                {!state.isRecording && !cameraError && (
                  <div className="absolute inset-0 flex items-center justify-center z-20 bg-dark-900/50">
                    <div className="text-center">
                      <p className="text-white/60 font-mono text-sm">Press START to begin detection</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Speech input visualization */
              <div className="aspect-video glass-card-strong flex items-center justify-center">
                <div className="text-center space-y-6">
                  <motion.div
                    animate={isListening ? { scale: [1, 1.2, 1] } : {}}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="text-8xl"
                  >
                    🎤
                  </motion.div>
                  {isListening ? (
                    <div>
                      <p className="neon-text-cyan font-mono text-sm animate-pulse">LISTENING...</p>
                      {transcript && <p className="text-white/60 mt-2 text-sm italic">"{transcript}"</p>}
                    </div>
                  ) : (
                    <p className="text-white/40 font-mono text-sm">Press START to speak</p>
                  )}
                  {!recognitionSupported && (
                    <p className="text-yellow-400 text-xs">Speech recognition not supported in this browser</p>
                  )}
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="flex gap-3">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={toggleRecording}
                className={`flex-1 py-3 rounded-lg font-display font-bold text-sm uppercase tracking-widest transition-all duration-200 ${
                  isActive
                    ? 'bg-red-500/20 border border-red-500/50 text-red-400 hover:bg-red-500/30'
                    : 'btn-cyber btn-primary'
                }`}
              >
                {isActive ? '⏹ STOP' : '▶ START'}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={clearAll}
                className="px-4 py-3 rounded-lg glass-card border border-white/10 text-white/50 hover:text-white/80 transition-all text-sm"
                title="Clear session"
              >
                ✕
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={speakNow}
                disabled={!state.currentSentence}
                className="px-4 py-3 rounded-lg glass-card border border-neon-purple/30 text-neon-purple hover:bg-neon-purple/10 transition-all text-sm disabled:opacity-30"
                title="Speak output"
              >
                🔊
              </motion.button>
            </div>

            {/* Current gesture */}
            <AnimatePresence mode="wait">
              {state.currentGesture && (
                <motion.div
                  key={state.currentGesture.gesture}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="glass-card p-4 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs text-white/40 font-mono uppercase tracking-wider">Detected Gesture</p>
                    <p className="font-display font-bold text-xl neon-text-blue mt-1">
                      {state.currentGesture.gesture?.replace(/_/g, ' ').toUpperCase()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-white/40 font-mono">Confidence</p>
                    <p className="font-display font-bold text-neon-cyan">
                      {Math.round((state.currentGesture.confidence || 0) * 100)}%
                    </p>
                    <div className="w-20 h-1 bg-dark-600 rounded mt-1">
                      <div
                        className="confidence-bar h-full"
                        style={{ width: `${(state.currentGesture.confidence || 0) * 100}%` }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Right: Output panel ─────────────────────────────────────── */}
          <div className="space-y-4">

            {/* Word stream */}
            <div className="glass-card-strong p-4">
              <p className="text-xs text-white/40 font-mono uppercase tracking-wider mb-3">Word Stream</p>
              <div className="flex flex-wrap gap-2 min-h-[60px]">
                <AnimatePresence>
                  {state.gestureHistory.slice(-12).map((item, i) => (
                    <motion.span
                      key={`${item.gesture}-${item.timestamp}`}
                      initial={{ opacity: 0, scale: 0.8, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      className="px-3 py-1 rounded-full text-xs font-mono border border-neon-blue/30 bg-neon-blue/10 text-neon-blue"
                    >
                      {item.gesture.replace(/_/g, ' ')}
                    </motion.span>
                  ))}
                </AnimatePresence>
                {state.gestureHistory.length === 0 && (
                  <p className="text-white/20 text-sm font-mono">Detected words will appear here...</p>
                )}
              </div>
            </div>

            {/* Formed sentence — English */}
            <div className="glass-card-strong p-6 neon-border-blue">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-white/40 font-mono uppercase tracking-wider">English Output</p>
                <button
                  onClick={() => navigator.clipboard?.writeText(state.currentSentence)}
                  className="text-xs text-white/30 hover:text-white/60 transition-colors"
                >
                  Copy
                </button>
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={state.currentSentence}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-body text-2xl md:text-3xl text-white leading-relaxed min-h-[80px]"
                >
                  {state.currentSentence || (
                    <span className="text-white/20 text-lg">Recognized sentence appears here...</span>
                  )}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Hindi translation */}
            <div className="glass-card-strong p-6 neon-border-purple">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-white/40 font-mono uppercase tracking-wider">
                  हिंदी अनुवाद {translating && <span className="text-neon-blue animate-pulse">...</span>}
                </p>
                <button
                  onClick={() => speak(state.translatedText, 'hi')}
                  className="text-xs text-neon-purple hover:text-neon-purple/80 transition-colors"
                  disabled={!state.translatedText}
                >
                  🔊 सुनें
                </button>
              </div>
              <motion.p
                key={state.translatedText}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-body text-2xl text-white/90 leading-relaxed min-h-[80px]"
                style={{ fontFamily: 'Noto Sans Devanagari, sans-serif' }}
              >
                {state.translatedText || (
                  <span className="text-white/20 text-lg">अनुवाद यहाँ दिखेगा...</span>
                )}
              </motion.p>
            </div>

            {/* Auto-speak toggle */}
            <div className="glass-card p-3 flex items-center justify-between">
              <span className="text-sm text-white/60 font-mono">Auto-speak on recognition</span>
              <button
                onClick={() => setAutoSpeak(!autoSpeak)}
                className={`w-12 h-6 rounded-full transition-all duration-200 relative ${
                  autoSpeak ? 'bg-neon-blue/40' : 'bg-dark-600'
                }`}
              >
                <span className={`absolute top-0.5 w-5 h-5 rounded-full transition-all duration-200 ${
                  autoSpeak ? 'left-6 bg-neon-blue' : 'left-0.5 bg-white/30'
                }`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function HUDPill({ label, value, color }) {
  const colors = {
    cyan: 'text-neon-cyan border-neon-cyan/30 bg-neon-cyan/10',
    green: 'text-green-400 border-green-400/30 bg-green-400/10',
    orange: 'text-orange-400 border-orange-400/30 bg-orange-400/10',
    gray: 'text-white/40 border-white/10 bg-white/5',
  };
  return (
    <div className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-mono border ${colors[color] || colors.gray}`}>
      <span className="text-white/40">{label}</span>
      <span className="font-bold">{value}</span>
    </div>
  );
}