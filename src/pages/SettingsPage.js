// src/pages/SettingsPage.js
import React from 'react';
import { motion } from 'framer-motion';
import { useApp, actions } from '../context/AppContext';

const SettingRow = ({ label, description, children }) => (
  <div className="flex items-center justify-between py-4 border-b border-white/5">
    <div>
      <p className="text-white/80 font-body text-base">{label}</p>
      {description && <p className="text-white/40 text-xs font-mono mt-0.5">{description}</p>}
    </div>
    <div className="flex-shrink-0 ml-4">{children}</div>
  </div>
);

const Toggle = ({ value, onChange }) => (
  <button onClick={() => onChange(!value)}
    className={`w-12 h-6 rounded-full relative transition-all duration-200 ${value ? 'bg-neon-blue/40' : 'bg-dark-600'}`}>
    <span className={`absolute top-0.5 w-5 h-5 rounded-full transition-all duration-200 ${value ? 'left-6 bg-neon-blue shadow-neon-blue' : 'left-0.5 bg-white/30'}`} />
  </button>
);

const Select = ({ value, onChange, options }) => (
  <select
    value={value}
    onChange={e => onChange(e.target.value)}
    className="glass-card border border-white/10 text-white/80 rounded-lg px-3 py-1.5 text-sm font-mono bg-dark-800 focus:border-neon-blue/50 outline-none"
  >
    {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
  </select>
);

const Slider = ({ value, onChange, min = 0, max = 1, step = 0.1, format = v => v }) => (
  <div className="flex items-center gap-3">
    <span className="text-sm text-neon-blue font-mono w-10 text-right">{format(value)}</span>
    <input type="range" min={min} max={max} step={step} value={value}
      onChange={e => onChange(parseFloat(e.target.value))}
      className="w-32 accent-neon-blue cursor-pointer" />
  </div>
);

export default function SettingsPage() {
  const { state, dispatch } = useApp();

  const LANG_OPTIONS = [
    { value: 'en', label: 'English' },
    { value: 'hi', label: 'Hindi (हिंदी)' },
  ];

  const sections = [
    {
      title: 'Language',
      icon: '🌐',
      settings: [
        { label: 'Input Language', desc: 'Language for speech recognition and sentence formation',
          control: <Select value={state.language} onChange={v => dispatch(actions.setLanguage(v))} options={LANG_OPTIONS} /> },
        { label: 'Output Language', desc: 'Language for translation output',
          control: <Select value={state.targetLanguage} onChange={v => dispatch(actions.setTargetLanguage(v))} options={LANG_OPTIONS} /> },
      ]
    },
    {
      title: 'Speech',
      icon: '🔊',
      settings: [
        { label: 'Text-to-Speech', desc: 'Automatically speak recognized gestures',
          control: <Toggle value={state.speechEnabled} onChange={v => dispatch(actions.setSpeechEnabled(v))} /> },
        { label: 'Speech Rate', desc: 'Speed of speech synthesis (0.5x → 2.0x)',
          control: <Slider value={state.speechRate} onChange={v => dispatch(actions.setSpeechRate(v))} min={0.5} max={2} step={0.1} format={v => `${v}x`} /> },
      ]
    },
    {
      title: 'Detection',
      icon: '👁️',
      settings: [
        { label: 'Show Hand Landmarks', desc: 'Draw 21-point skeleton overlay on camera feed',
          control: <Toggle value={state.showLandmarks} onChange={v => dispatch(actions.setShowLandmarks(v))} /> },
        { label: 'Confidence Threshold', desc: 'Minimum confidence to register a gesture (0.4–0.9)',
          control: <Slider value={state.confidenceThreshold} onChange={v => dispatch(actions.setConfidenceThreshold(v))} min={0.4} max={0.9} step={0.05} format={v => `${Math.round(v*100)}%`} /> },
      ]
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="page-wrapper pt-24 pb-12 px-4 md:px-6"
    >
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="font-display font-black text-3xl gradient-text mb-2">SETTINGS</h1>
          <p className="text-white/50 text-sm font-mono">Configure your SignSpeak experience</p>
        </div>

        <div className="space-y-6">
          {sections.map(({ title, icon, settings }) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card-strong p-6"
            >
              <h2 className="font-display font-bold text-sm uppercase tracking-widest text-neon-blue mb-4 flex items-center gap-2">
                <span>{icon}</span> {title}
              </h2>
              {settings.map(({ label, desc, control }) => (
                <SettingRow key={label} label={label} description={desc}>
                  {control}
                </SettingRow>
              ))}
            </motion.div>
          ))}

          {/* Service Status */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card-strong p-6">
            <h2 className="font-display font-bold text-sm uppercase tracking-widest text-neon-blue mb-4">⚙️ Service Status</h2>
            {[
              { name: 'Backend API', status: state.apiOnline, url: 'localhost:5000' },
              { name: 'ML Service', status: state.mlOnline, url: 'localhost:8000' },
              { name: 'Speech API', status: 'speechSynthesis' in window, url: 'Web API' },
              { name: 'MediaPipe', status: true, url: 'CDN' },
            ].map(({ name, status, url }) => (
              <div key={name} className="flex items-center justify-between py-3 border-b border-white/5">
                <div>
                  <p className="text-white/80 text-sm">{name}</p>
                  <p className="text-white/30 text-xs font-mono">{url}</p>
                </div>
                <div className={`flex items-center gap-2 text-xs font-mono ${status ? 'text-green-400' : 'text-red-400'}`}>
                  <span className={`w-2 h-2 rounded-full ${status ? 'bg-green-400 shadow-[0_0_4px_#00ff88]' : 'bg-red-400'}`} />
                  {status ? 'ONLINE' : 'OFFLINE'}
                </div>
              </div>
            ))}
          </motion.div>

          {/* Demo credentials */}
          <div className="glass-card p-4 border border-neon-blue/20">
            <p className="text-xs text-white/40 font-mono uppercase tracking-wider mb-2">Demo Credentials</p>
            <p className="text-sm font-mono text-white/60">Email: <span className="text-neon-cyan">demo@signspeak.ai</span></p>
            <p className="text-sm font-mono text-white/60">Password: <span className="text-neon-cyan">demo1234</span></p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}