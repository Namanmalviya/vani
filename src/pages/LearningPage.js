// src/pages/LearningPage.js — Interactive practice mode for sign language learners
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp, actions } from '../context/AppContext';
import { useSpeech } from '../hooks/useSpeech';
import Webcam from 'react-webcam';
import Practice from './practice';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const CURRICULUM = [
  { id: 1, gesture: 'hello', emoji: '👋', category: 'Greetings', difficulty: 1,
    description: 'Wave your open hand from the forehead outward.',
    hint: 'Flat hand, touch forehead, wave outward', points: 10 },
  { id: 2, gesture: 'thank_you', emoji: '🙏', category: 'Courtesy', difficulty: 1,
    description: 'Flat hand touches lips then moves forward toward the person.',
    hint: 'Touch lips → extend forward', points: 10 },
  { id: 3, gesture: 'yes', emoji: '✅', category: 'Basics', difficulty: 1,
    description: 'Closed fist nods up and down like a head nodding yes.',
    hint: 'Fist, bob up and down', points: 10 },
  { id: 4, gesture: 'no', emoji: '❌', category: 'Basics', difficulty: 1,
    description: 'Index and middle finger tap together like a mouth saying no.',
    hint: 'Two fingers snap closed', points: 10 },
  { id: 5, gesture: 'please', emoji: '🤲', category: 'Courtesy', difficulty: 2,
    description: 'Flat hand rubs circular motion on chest.',
    hint: 'Circular rub on chest', points: 15 },
  { id: 6, gesture: 'help', emoji: '🆘', category: 'Emergency', difficulty: 2,
    description: 'Thumbs-up hand is lifted up by a flat other hand.',
    hint: 'Thumb up, other hand pushes up', points: 15 },
  { id: 7, gesture: 'love', emoji: '❤️', category: 'Emotions', difficulty: 2,
    description: 'Cross both arms over the chest in a self-hug position.',
    hint: 'Arms crossed over chest', points: 15 },
  { id: 8, gesture: 'eat', emoji: '🍽️', category: 'Daily', difficulty: 2,
    description: 'Bunch fingertips together and tap to the mouth.',
    hint: 'Bunch fingers, tap lips', points: 15 },
  { id: 9, gesture: 'good', emoji: '👍', category: 'Evaluation', difficulty: 1,
    description: 'Thumbs up position.', hint: 'Thumb up!', points: 10 },
  { id: 10, gesture: 'stop', emoji: '✋', category: 'Actions', difficulty: 2,
    description: 'Flat palm facing outward like a "stop" sign.',
    hint: 'Open palm facing out', points: 15 },
];

const DIFFICULTY_COLORS = { 1: 'neon-green', 2: 'neon-blue', 3: 'neon-purple' };
const DIFFICULTY_LABELS = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced' };

export default function LearningPage() {
  const { state, dispatch } = useApp();
  const { speak } = useSpeech();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [selectedGesture, setSelectedGesture] = useState(null);
  const [practiceMode, setPracticeMode] = useState(false);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null); // 'correct' | 'incorrect' | null
  const [attemptCount, setAttemptCount] = useState(0);
  const [filter, setFilter] = useState('All');
  const [cameraReady, setCameraReady] = useState(false);
  const [detectedGesture, setDetectedGesture] = useState(null);

  const categories = ['All', ...new Set(CURRICULUM.map(g => g.category))];

  const filtered = filter === 'All'
    ? CURRICULUM
    : CURRICULUM.filter(g => g.category === filter);

  // ── Start camera for practice ─────────────────────────────────────────────
  useEffect(() => {
    if (!practiceMode) return;

    let stream;
    navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
      .then(s => {
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play();
          setCameraReady(true);
        }
      })
      .catch(() => {
        setCameraReady(false);
        // Demo: simulate random detections
        startDemoDetection();
      });

    return () => {
      stream?.getTracks().forEach(t => t.stop());
      setCameraReady(false);
    };
  }, [practiceMode, selectedGesture]);

  // ── Demo detection simulation ─────────────────────────────────────────────
  const startDemoDetection = () => {
    const demoInterval = setInterval(async () => {
      if (!selectedGesture) return;

      // Simulate 70% success rate for demo
      const success = Math.random() > 0.3;
      const detected = success
        ? selectedGesture.gesture
        : CURRICULUM[Math.floor(Math.random() * CURRICULUM.length)].gesture;

      setDetectedGesture({ gesture: detected, confidence: 0.6 + Math.random() * 0.35 });
      checkResult(detected);
    }, 3000);

    return () => clearInterval(demoInterval);
  };

  // ── Check if detected gesture matches target ──────────────────────────────
  const checkResult = (detected) => {
    if (!selectedGesture) return;

    setAttemptCount(prev => prev + 1);

    if (detected === selectedGesture.gesture) {
      setFeedback('correct');
      setScore(prev => prev + selectedGesture.points);
      speak(`Correct! Great job signing ${selectedGesture.gesture.replace(/_/g, ' ')}!`);

      // Report progress to backend
      fetch(`${API_URL}/api/learning/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gesture: selectedGesture.gesture, success: true, confidence: 0.85 }),
      }).catch(() => {});

      // Auto-advance after 2s
      setTimeout(() => {
        setFeedback(null);
        const idx = CURRICULUM.findIndex(g => g.id === selectedGesture.id);
        if (idx < CURRICULUM.length - 1) setSelectedGesture(CURRICULUM[idx + 1]);
        else setPracticeMode(false);
      }, 2000);
    } else {
      setFeedback('incorrect');
      speak(`Try again! Remember: ${selectedGesture.hint}`);
      setTimeout(() => setFeedback(null), 1500);
    }
  };

  const startPractice = (gesture) => {
    setSelectedGesture(gesture);
    setPracticeMode(true);
    setFeedback(null);
    setDetectedGesture(null);
    speak(`Let's practice: ${gesture.gesture.replace(/_/g, ' ')}. ${gesture.description}`);
  };

  const exitPractice = () => {
    setPracticeMode(false);
    setSelectedGesture(null);
    setFeedback(null);
    setDetectedGesture(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="page-wrapper pt-24 pb-12 px-4 md:px-6"
    >
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="font-display font-black text-3xl md:text-4xl gradient-text mb-2">
            LEARNING MODE
          </h1>
          <p className="text-white/50 text-sm font-mono">
            Practice gestures with real-time AI feedback
          </p>
        </div>

        {/* Score bar */}
        <div className="glass-card p-4 mb-8 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div>
              <p className="text-xs text-white/40 font-mono">SCORE</p>
              <p className="font-display font-bold text-2xl neon-text-cyan">{score}</p>
            </div>
            <div>
              <p className="text-xs text-white/40 font-mono">ATTEMPTS</p>
              <p className="font-display font-bold text-2xl text-white/80">{attemptCount}</p>
            </div>
            <div>
              <p className="text-xs text-white/40 font-mono">ACCURACY</p>
              <p className="font-display font-bold text-2xl neon-text-blue">
                {attemptCount > 0 ? Math.round((score / (attemptCount * 10)) * 100) : 0}%
              </p>
            </div>
          </div>
          <div className="text-3xl font-bold neon-text-purple font-display">
            {score >= 100 ? '🏆' : score >= 50 ? '⭐' : '📚'} LEVEL {Math.floor(score / 50) + 1}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!practiceMode ? (
            /* ── Gesture Grid ───────────────────────────────────────────── */
            <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {/* Category filter */}
              <div className="flex flex-wrap gap-2 mb-6">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setFilter(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-all ${
                      filter === cat
                        ? 'bg-neon-blue/20 border border-neon-blue/50 text-neon-blue'
                        : 'border border-white/10 text-white/40 hover:text-white/70'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {filtered.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    whileHover={{ y: -4, scale: 1.02 }}
                    className="glass-card p-5 cursor-pointer group transition-all duration-300 hover:border-neon-blue/40"
                    onClick={() => startPractice(item)}
                  >
                    <div className="text-4xl mb-3 text-center">{item.emoji}</div>
                    <p className="font-display font-bold text-sm text-white text-center uppercase tracking-wider mb-1">
                      {item.gesture.replace(/_/g, ' ')}
                    </p>
                    <p className="text-xs text-white/40 text-center font-mono mb-3">{item.category}</p>

                    <div className={`flex items-center justify-center gap-1 text-xs font-mono text-${DIFFICULTY_COLORS[item.difficulty]}`}>
                      {'●'.repeat(item.difficulty)}{'○'.repeat(3 - item.difficulty)}
                      <span className="ml-1">{DIFFICULTY_LABELS[item.difficulty]}</span>
                    </div>

                    <div className="mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="text-center text-xs text-neon-blue font-mono">▶ PRACTICE</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : (
            /* ── Practice Mode ───────────────────────────────────────────── */
            <motion.div
              key="practice"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="grid lg:grid-cols-2 gap-8"
            >
              {/* Camera view */}
              <div className="space-y-4">
                <div className={`webcam-container aspect-video relative bg-dark-800 transition-all duration-300 ${
                  feedback === 'correct' ? 'border-neon-green shadow-neon-cyan' :
                  feedback === 'incorrect' ? 'border-red-500 shadow-[0_0_20px_rgba(255,0,0,0.3)]' :
                  ''
                }`}>
                  <video ref={videoRef} className="w-full h-full object-cover" style={{ transform: 'scaleX(-1)' }} playsInline muted />
                  <canvas ref={canvasRef} className="landmark-canvas" width={640} height={480} />

                  {!cameraReady && (
                    <div className="absolute inset-0 flex items-center justify-center bg-dark-800/90 z-20">
                      <div className="text-center">
                        <div className="text-5xl mb-3 animate-float">{selectedGesture?.emoji}</div>
                        {/* <p className="text-white/50 font-mono text-sm">Demo Mode — No camera</p> */}
                        <Practice />
                      </div>
                    </div>
                  )}

                  {/* Feedback overlay */}
                  <AnimatePresence>
                    {feedback && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 flex items-center justify-center z-30 bg-black/50"
                      >
                        <div className={`text-7xl ${feedback === 'correct' ? 'animate-bounce' : 'animate-pulse'}`}>
                          {feedback === 'correct' ? '✅' : '❌'}
                        </div>
                        <div className={`absolute bottom-8 text-2xl font-display font-bold ${
                          feedback === 'correct' ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {feedback === 'correct' ? 'PERFECT!' : 'TRY AGAIN'}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Current detection */}
                {detectedGesture && (
                  <div className="glass-card p-3 flex justify-between items-center">
                    <div>
                      <p className="text-xs text-white/40 font-mono">YOU'RE SIGNING</p>
                      <p className="font-display font-bold neon-text-blue">
                        {detectedGesture.gesture.replace(/_/g, ' ').toUpperCase()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-white/40 font-mono">CONFIDENCE</p>
                      <p className="font-display text-neon-cyan">{Math.round(detectedGesture.confidence * 100)}%</p>
                    </div>
                  </div>
                )}

                <button
                  onClick={exitPractice}
                  className="w-full py-2 rounded-lg border border-white/10 text-white/50 hover:text-white/80 font-mono text-sm transition-colors"
                >
                  ← Back to Lessons
                </button>
              </div>

              {/* Instructions */}
              <div className="space-y-6">
                <div className="glass-card-strong p-8 text-center">
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="text-8xl mb-4"
                  >
                    {selectedGesture?.emoji}
                  </motion.div>
                  <h2 className="font-display font-black text-3xl neon-text-blue mb-2">
                    {selectedGesture?.gesture.replace(/_/g, ' ').toUpperCase()}
                  </h2>
                  <p className="text-white/60 mb-4 leading-relaxed">{selectedGesture?.description}</p>
                  <div className="glass-card p-3 rounded-lg border border-neon-cyan/20">
                    <p className="text-xs text-white/40 font-mono uppercase tracking-wider mb-1">💡 Hint</p>
                    <p className="text-neon-cyan text-sm font-mono">{selectedGesture?.hint}</p>
                  </div>
                </div>

                <div className="glass-card p-4">
                  <p className="text-xs text-white/40 font-mono uppercase tracking-wider mb-3">Progress</p>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-white/60">This session</span>
                    <span className="font-display text-neon-blue">+{score} pts</span>
                  </div>
                  <div className="w-full h-2 bg-dark-600 rounded-full">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(score, 100)}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-neon-blue to-neon-cyan"
                      style={{ boxShadow: '0 0 8px #00d4ff' }}
                    />
                  </div>
                </div>

                <div className="glass-card p-4">
                  <p className="text-xs text-white/40 font-mono uppercase tracking-wider mb-3">All Gestures</p>
                  <div className="grid grid-cols-5 gap-2">
                    {CURRICULUM.map(g => (
                      <button
                        key={g.id}
                        onClick={() => { setSelectedGesture(g); setFeedback(null); speak(g.gesture.replace(/_/g, ' ')); }}
                        title={g.gesture}
                        className={`p-2 rounded text-xl transition-all ${
                          selectedGesture?.id === g.id
                            ? 'bg-neon-blue/20 border border-neon-blue/50'
                            : 'hover:bg-white/5'
                        }`}
                      >
                        {g.emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}