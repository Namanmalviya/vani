// src/App.js — Main app with routing and global context
import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
//import Aa from './App'
import Main from './src/Appp.jsx'
import Navbar from './components/Navbar';
import ParticleBackground from './components/ParticleBackground';
import LandingPage from './pages/LandingPage';
import TranslatePage from './pages/TranslatePage';
import LearningPage from './pages/LearningPage';
import SettingsPage from './pages/SettingsPage';
import AboutPage from './pages/AboutPage';
import { AppProvider } from './context/AppContext';

// Animated route wrapper
function AnimatedRoutes() {
  const location = useLocation();
  return (<>
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/"          element={<LandingPage />} />
        
        <Route path="/learn"     element={<LearningPage />} />
        <Route path="/settings"  element={<SettingsPage />} />
        <Route path="/about"     element={<AboutPage />} />
        <Route path="/translate" element={<Main />} />
      </Routes>
      
    </AnimatePresence>

    </>
  );
  
}

export default function App() {
  // Draw particle background on canvas
  useEffect(() => {
    document.title = 'SignSpeak — AI Sign Language Communication';
  }, []);

  return (<>
    <AppProvider>
      <Router>
        <div className="relative min-h-screen bg-dark-900 overflow-x-hidden">
          {/* Fixed cyberpunk grid background */}
          <div className="fixed inset-0 cyber-grid opacity-40 z-0 pointer-events-none" />

          {/* Animated particle layer */}
          <ParticleBackground />

          {/* Radial glow orbs */}
          <div className="fixed top-[-20vh] left-[-10vw] w-[60vw] h-[60vw] rounded-full pointer-events-none z-0"
               style={{ background: 'radial-gradient(circle, rgba(0,212,255,0.06) 0%, transparent 70%)' }} />
          <div className="fixed bottom-[-20vh] right-[-10vw] w-[50vw] h-[50vw] rounded-full pointer-events-none z-0"
               style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.07) 0%, transparent 70%)' }} />

          {/* Navigation */}
          <Navbar />

          {/* Page content */}
          <main className="relative z-10">
            <AnimatedRoutes />
          </main>
        </div>
      </Router>
    </AppProvider>

    </>
    
    
  );
}