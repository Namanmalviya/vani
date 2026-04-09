// src/components/Navbar.js
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';

const NAV_LINKS = [
  { path: '/',          label: 'Home',      icon: '⬡' },
  { path: '/translate', label: 'Translate', icon: '◈' },
  { path: '/learn',     label: 'Learn',     icon: '◉' },
  { path: '/settings',  label: 'Settings',  icon: '◎' },
  { path: '/about',     label: 'About',     icon: '◇' },
];

export default function Navbar() {
  const location = useLocation();
  const { state } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => setMenuOpen(false), [location]);

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass-card-strong border-b border-neon-blue/20 shadow-neon-blue'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative w-10 h-10">
            <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-neon-blue to-neon-purple opacity-20 group-hover:opacity-40 transition-opacity" />
            <div className="absolute inset-0 flex items-center justify-center text-2xl">🤟</div>
          </div>
          <div>
            <div className="font-display font-bold text-lg neon-text-blue tracking-widest">
              <span className="text-purple">वाणी</span>
            </div>
            <div className="text-xs text-white/40 font-mono tracking-wider">AI COMMUNICATION</div>
          </div>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map(({ path, label }) => (
            <Link
              key={path}
              to={path}
              className={`nav-link ${location.pathname === path ? 'active' : ''}`}
            >
              {label}
            </Link>
          ))}
        </div>

        {/* Status indicators + hamburger */}
        <div className="flex items-center gap-4">
          {/* Service status pills */}
          <div className="hidden md:flex items-center gap-2">
            <StatusPill label="API" online={state.apiOnline} />
            <StatusPill label="ML" online={state.mlOnline} />
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden w-8 h-8 flex flex-col justify-center gap-1.5 cursor-pointer"
          >
            {[0,1,2].map(i => (
              <motion.span
                key={i}
                animate={menuOpen ? {
                  rotate: i === 0 ? 45 : i === 2 ? -45 : 0,
                  y: i === 0 ? 8 : i === 2 ? -8 : 0,
                  opacity: i === 1 ? 0 : 1,
                } : { rotate: 0, y: 0, opacity: 1 }}
                className="block h-0.5 w-full bg-neon-blue rounded"
              />
            ))}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden glass-card-strong border-t border-neon-blue/20 overflow-hidden"
          >
            <div className="px-6 py-4 flex flex-col gap-4">
              {NAV_LINKS.map(({ path, label, icon }) => (
                <Link
                  key={path}
                  to={path}
                  className={`flex items-center gap-3 py-2 nav-link text-base ${
                    location.pathname === path ? 'active' : ''
                  }`}
                >
                  <span className="text-neon-blue">{icon}</span>
                  {label}
                </Link>
              ))}
              <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                <StatusPill label="API" online={state.apiOnline} />
                <StatusPill label="ML" online={state.mlOnline} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

function StatusPill({ label, online }) {
  return (
    <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-mono border ${
      online
        ? 'border-neon-green/30 bg-neon-green/10 text-neon-green'
        : 'border-red-500/30 bg-red-500/10 text-red-400'
    }`}>
      <span className={`status-dot ${online ? 'active' : 'inactive'}`}
            style={{ width: 6, height: 6, background: online ? '#00ff88' : '#ff4444',
                     boxShadow: online ? '0 0 4px #00ff88' : 'none' }} />
      {label}
    </div>
  );
}