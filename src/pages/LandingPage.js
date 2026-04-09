// src/pages/LandingPage.js — Hero page with 3D visuals
import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const FloatingHand3D = lazy(() => import('../components/FloatingHand3D'));

const FEATURES = [
  { icon: '👁️', title: 'Real-Time Detection', desc: 'MediaPipe tracks 21 hand keypoints at 30fps with sub-100ms latency.' },
  { icon: '🧠', title: 'AI Recognition', desc: 'TensorFlow model classifies 34+ gestures with 90%+ accuracy.' },
  { icon: '🔊', title: 'Speech Output', desc: 'Converts recognized gestures to natural speech via Web Speech API.' },
  { icon: '🌐', title: 'Multilingual', desc: 'Real-time translation between English and Hindi with NLP sentence formation.' },
  { icon: '📚', title: 'Learning Mode', desc: 'Interactive practice with live feedback for children and learners.' },
  { icon: '🧤', title: 'Smart Glove', desc: 'API-ready integration for hardware sensor-based input devices.' },
];

const STATS = [
  { value: '34+', label: 'Gestures' },
  { value: '30fps', label: 'Real-time' },
  { value: '2', label: 'Languages' },
  { value: '<100ms', label: 'Latency' },
];

const fadeUp = { hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0 } };
const stagger = { show: { transition: { staggerChildren: 0.1 } } };

export default function LandingPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="page-wrapper"
    >
      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center w-full py-16">

          {/* Left: Text */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="space-y-8 z-10"
          >
            {/* Badge */}
            <motion.div variants={fadeUp}>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono font-semibold tracking-widest uppercase border border-neon-blue/30 bg-neon-blue/10 text-neon-blue">
                <span className="status-dot active" style={{ width: 6, height: 6, background: '#00ff88', boxShadow: '0 0 4px #00ff88' }} />
                AI-Powered Communication System
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1 variants={fadeUp} className="font-display font-black leading-none">
              <span className="block text-5xl md:text-7xl text-white">BRIDGE</span>
              <span className="block text-5xl md:text-7xl gradient-text">THE</span>
              <span className="block text-5xl md:text-7xl text-white">SILENCE</span>
            </motion.h1>

            <motion.p variants={fadeUp} className="text-lg text-white/60 max-w-lg font-body leading-relaxed">
              Real-time sign language to speech translation powered by MediaPipe and TensorFlow.
              Empowering deaf and non-verbal users with AI-first communication.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
              <Link to="/translate" className="btn-cyber btn-primary text-sm font-display">
                ⚡ Start Translating
              </Link>
              <Link to="/learn" className="btn-secondary text-sm font-display px-6 py-3">
                📚 Learn Signs
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div variants={fadeUp} className="grid grid-cols-4 gap-4 pt-4">
              {STATS.map(({ value, label }) => (
                <div key={label} className="text-center">
                  <div className="font-display font-bold text-xl neon-text-blue">{value}</div>
                  <div className="text-xs text-white/40 font-mono uppercase tracking-wider">{label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right: 3D Hand */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="relative h-[500px] lg:h-[600px]"
          >
            <Suspense fallback={
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-8xl animate-float">🤟</div>
              </div>
            }>
              <FloatingHand3D />
            </Suspense>

            {/* HUD overlays */}
            <div className="absolute top-8 left-8 glass-card px-3 py-2 text-xs font-mono text-neon-blue border border-neon-blue/30">
              <div className="text-white/40">DETECTION</div>
              <div>ACTIVE ■■■■□</div>
            </div>
            <div className="absolute bottom-8 right-8 glass-card px-3 py-2 text-xs font-mono text-neon-cyan border border-neon-cyan/30">
              <div className="text-white/40">KEYPOINTS</div>
              <div>21/21 ✓</div>
            </div>
          </motion.div>
        </div>

        {/* Scan line */}
        <div className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-neon-blue to-transparent opacity-20 pointer-events-none"
             style={{ top: '50%', animation: 'scan 8s linear infinite' }} />
      </section>

      {/* ── Features ──────────────────────────────────────────────────── */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display font-bold text-3xl md:text-4xl gradient-text mb-4">CORE CAPABILITIES</h2>
            <p className="text-white/50 max-w-xl mx-auto">
              A complete end-to-end pipeline from camera capture to spoken output.
            </p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {FEATURES.map(({ icon, title, desc }) => (
              <motion.div
                key={title}
                variants={fadeUp}
                whileHover={{ y: -4, scale: 1.02 }}
                className="glass-card p-6 cursor-default group hud-corner transition-all duration-300 hover:border-neon-blue/40"
              >
                <div className="text-3xl mb-4">{icon}</div>
                <h3 className="font-display font-semibold text-sm text-neon-blue uppercase tracking-widest mb-2">
                  {title}
                </h3>
                <p className="text-white/60 text-sm leading-relaxed">{desc}</p>
                <div className="mt-4 h-px bg-gradient-to-r from-neon-blue/40 to-transparent
                                opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Pipeline ──────────────────────────────────────────────────── */}
      {/* <section className="py-16 relative">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card-strong p-8 text-center"
          >
            {/* <h2 className="font-display font-bold text-2xl neon-text-blue mb-8">HOW IT WORKS</h2> */}
            {/* <div className="flex flex-wrap items-center justify-center gap-4">
              {['Webcam Input', '→', 'MediaPipe', '→', 'TensorFlow', '→', 'Text', '→', 'Speech'].map((step, i) => (
                step === '→'
                  ? <span key={i} className="text-neon-blue/50 text-xl">⟶</span>
                  : (
                    <div key={i} className="px-4 py-2 rounded glass-card border border-neon-purple/30 text-sm font-mono text-white/80">
                      {step}
                    </div>
                  )
              ))}
            </div> */}
          {/* </motion.div>
        </div>
      </section> */} 

      {/* ── CTA ───────────────────────────────────────────────────────── */}
      <section className="py-24">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display font-black text-4xl md:text-5xl mb-6">
              <span className="gradient-text-alt">START COMMUNICATING</span>
            </h2>
            <p className="text-white/50 mb-8">
              Open your camera and start signing. AI does the rest.
            </p>
            <Link to="/translate" className="btn-cyber btn-primary text-base">
              🤟 Launch Translator
            </Link>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
}