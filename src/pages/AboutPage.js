// src/pages/AboutPage.js
import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

// const STACK = [
//   { layer: 'Frontend', items: ['React.js', 'Tailwind CSS', 'Three.js / R3F', 'Framer Motion', 'MediaPipe JS'] },
//   { layer: 'Backend', items: ['Node.js', 'Express.js', 'Socket.io', 'JWT Auth', 'MongoDB'] },
//   { layer: 'ML Service', items: ['Python FastAPI', 'TensorFlow', 'MediaPipe Hands', 'NumPy / OpenCV', 'gTTS'] },
//   { layer: 'AI Pipeline', items: ['Hand Landmark Detection', 'Gesture Classification', 'NLP Sentence Formation', 'Multilingual Translation', 'Speech Synthesis'] },
// ];

// const TEAM_ROLES = [
//   { role: 'AI/ML Engineer', icon: '🧠', desc: 'MediaPipe + TensorFlow gesture model' },
//   { role: 'Full Stack Dev', icon: '⚡', desc: 'MERN stack + real-time WebSockets' },
//   { role: 'UI/UX Designer', icon: '🎨', desc: 'Cyberpunk design system + 3D elements' },
//   { role: 'Accessibility Lead', icon: '♿', desc: 'Deaf & non-verbal user research' },
// ];

const fadeUp = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0 } };

export default function AboutPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="page-wrapper pt-24 pb-16 px-4 md:px-6"
    >
      <div className="max-w-5xl mx-auto space-y-16">

        {/* Mission */}
        <motion.section variants={fadeUp} initial="hidden" animate="show" className="text-center">
          <div className="inline-block text-5xl mb-6 animate-float">🤟</div>
          <h1 className="font-display font-black text-4xl md:text-5xl gradient-text mb-6">ABOUT वाणी</h1>
          <p className="text-xl text-white/60 max-w-3xl mx-auto leading-relaxed">
            SignSpeak is an AI-powered communication bridge for the 70 million deaf people
            and millions of non-verbal individuals worldwide. We use real-time computer vision
            and machine learning to translate sign language into text and speech — instantly.
          </p>
        </motion.section>

        {/* Impact stats */}
        <motion.section
          variants={{ show: { transition: { staggerChildren: 0.1 } } }}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6"
        >
          {[
            { num: '70M+', label: 'Deaf people globally' },
            { num: '300+', label: 'Sign languages worldwide' },
            { num: '<100ms', label: 'Recognition latency' },
            { num: '90%+', label: 'Model accuracy (trained)' },
          ].map(({ num, label }) => (
            <motion.div key={label} variants={fadeUp} className="glass-card-strong p-6 text-center">
              <p className="font-display font-black text-3xl neon-text-cyan mb-2">{num}</p>
              <p className="text-white/50 text-xs font-mono uppercase tracking-wider">{label}</p>
            </motion.div>
          ))}
        </motion.section>

        {/* Tech stack */}
        {/* <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="font-display font-bold text-2xl neon-text-blue text-center mb-8 uppercase tracking-widest">
            Technology Stack
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {STACK.map(({ layer, items }) => (
              <div key={layer} className="glass-card p-5">
                <h3 className="font-display font-semibold text-xs uppercase tracking-widest text-neon-purple mb-4">{layer}</h3>
                <ul className="space-y-2">
                  {items.map(item => (
                    <li key={item} className="flex items-center gap-2 text-sm text-white/70">
                      <span className="text-neon-blue text-xs">▸</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </motion.section> */}

        {/* Architecture diagram */}
        <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="font-display font-bold text-2xl neon-text-blue text-center mb-8 uppercase tracking-widest">
            System Architecture
          </h2>
          <div className="glass-card-strong p-8">
            <div className="grid md:grid-cols-3 gap-4 text-sm font-mono">
              {[
                { title: 'FRONTEND', color: 'neon-blue', items: ['React UI', 'MediaPipe WASM', '3D Three.js', 'Socket.io Client'] },
                { title: 'BACKEND', color: 'neon-purple', items: ['Express REST', 'Socket.io Server', 'JWT Auth', 'MongoDB ODM'] },
                { title: 'ML SERVICE', color: 'neon-cyan', items: ['FastAPI Server', 'TensorFlow Model', 'MediaPipe CV', 'Translation API'] },
              ].map(({ title, color, items }) => (
                <div key={title} className={`glass-card p-4 border border-${color}/30`}>
                  <p className={`text-${color} font-display font-bold text-xs uppercase tracking-widest mb-3`}>{title}</p>
                  {items.map(i => <p key={i} className="text-white/60 text-xs py-1 border-b border-white/5">{i}</p>)}
                </div>
              ))}
            </div>
            {/* <div className="mt-6 text-center text-xs text-white/30 font-mono">
              Frontend ⟺ WebSocket ⟺ Backend ⟺ HTTP ⟺ ML Service
            </div> */}
          </div>
        </motion.section>

        {/* Team roles */}
        <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="font-display font-bold text-2xl neon-text-blue text-center mb-8 uppercase tracking-widest">
            Built For
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TEAM_ROLES.map(({ role, icon, desc }) => (
              <div key={role} className="glass-card p-5 text-center">
                <div className="text-3xl mb-3">{icon}</div>
                <p className="font-display font-semibold text-sm text-white mb-2">{role}</p>
                <p className="text-white/40 text-xs">{desc}</p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* CTA */}
        <motion.section initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center">
          <div className="glass-card-strong p-10">
            <h2 className="font-display font-black text-2xl gradient-text mb-4">START TRANSLATING NOW</h2>
            <p className="text-white/50 mb-8">Open your camera and bridge the communication gap with AI.</p>
            <Link to="/translate" className="btn-cyber btn-primary">
              🤟 Launch वाणी
            </Link>
          </div>
        </motion.section>
      </div>
    </motion.div>
  );
}