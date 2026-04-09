// src/context/AppContext.js — Global state management
import React, { createContext, useContext, useReducer, useEffect } from 'react';

const AppContext = createContext(null);

const initialState = {
  // Auth
  user: null,
  token: localStorage.getItem('signspeak_token') || null,
  isAuthenticated: false,

  // Settings
  language: localStorage.getItem('ss_lang') || 'en',
  targetLanguage: localStorage.getItem('ss_target_lang') || 'hi',
  speechEnabled: localStorage.getItem('ss_speech') !== 'false',
  speechRate: parseFloat(localStorage.getItem('ss_speech_rate') || '1.0'),
  confidenceThreshold: parseFloat(localStorage.getItem('ss_threshold') || '0.6'),
  showLandmarks: localStorage.getItem('ss_landmarks') !== 'false',

  // Translation state
  currentGesture: null,
  gestureHistory: [],
  currentSentence: '',
  translatedText: '',
  isRecording: false,

  // ML connection
  mlOnline: false,
  apiOnline: false,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload, isAuthenticated: !!action.payload };
    case 'SET_TOKEN':
      if (action.payload) localStorage.setItem('signspeak_token', action.payload);
      else localStorage.removeItem('signspeak_token');
      return { ...state, token: action.payload };
    case 'LOGOUT':
      localStorage.removeItem('signspeak_token');
      return { ...state, user: null, token: null, isAuthenticated: false };

    case 'SET_GESTURE':
      return { ...state, currentGesture: action.payload };
    case 'ADD_GESTURE':
      return {
        ...state,
        gestureHistory: [...state.gestureHistory.slice(-50), action.payload], // Keep last 50
      };
    case 'SET_SENTENCE':
      return { ...state, currentSentence: action.payload };
    case 'SET_TRANSLATION':
      return { ...state, translatedText: action.payload };
    case 'CLEAR_SESSION':
      return { ...state, gestureHistory: [], currentSentence: '', translatedText: '', currentGesture: null };
    case 'SET_RECORDING':
      return { ...state, isRecording: action.payload };

    case 'SET_LANGUAGE':
      localStorage.setItem('ss_lang', action.payload);
      return { ...state, language: action.payload };
    case 'SET_TARGET_LANGUAGE':
      localStorage.setItem('ss_target_lang', action.payload);
      return { ...state, targetLanguage: action.payload };
    case 'SET_SPEECH_ENABLED':
      localStorage.setItem('ss_speech', action.payload);
      return { ...state, speechEnabled: action.payload };
    case 'SET_SPEECH_RATE':
      localStorage.setItem('ss_speech_rate', action.payload);
      return { ...state, speechRate: action.payload };
    case 'SET_CONFIDENCE_THRESHOLD':
      localStorage.setItem('ss_threshold', action.payload);
      return { ...state, confidenceThreshold: action.payload };
    case 'SET_SHOW_LANDMARKS':
      localStorage.setItem('ss_landmarks', action.payload);
      return { ...state, showLandmarks: action.payload };

    case 'SET_ML_ONLINE':
      return { ...state, mlOnline: action.payload };
    case 'SET_API_ONLINE':
      return { ...state, apiOnline: action.payload };

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Check service health on mount
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/health`);
        dispatch({ type: 'SET_API_ONLINE', payload: res.ok });
      } catch { dispatch({ type: 'SET_API_ONLINE', payload: false }); }

      try {
        const res = await fetch(`${process.env.REACT_APP_ML_URL || 'http://localhost:8000'}/health`);
        dispatch({ type: 'SET_ML_ONLINE', payload: res.ok });
      } catch { dispatch({ type: 'SET_ML_ONLINE', payload: false }); }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000); // Re-check every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

// ── Action helpers ────────────────────────────────────────────────────────────
export const actions = {
  setGesture: (gesture) => ({ type: 'SET_GESTURE', payload: gesture }),
  addGesture: (gesture) => ({ type: 'ADD_GESTURE', payload: gesture }),
  setSentence: (text) => ({ type: 'SET_SENTENCE', payload: text }),
  setTranslation: (text) => ({ type: 'SET_TRANSLATION', payload: text }),
  clearSession: () => ({ type: 'CLEAR_SESSION' }),
  setRecording: (val) => ({ type: 'SET_RECORDING', payload: val }),
  setLanguage: (lang) => ({ type: 'SET_LANGUAGE', payload: lang }),
  setTargetLanguage: (lang) => ({ type: 'SET_TARGET_LANGUAGE', payload: lang }),
  setSpeechEnabled: (val) => ({ type: 'SET_SPEECH_ENABLED', payload: val }),
  setSpeechRate: (rate) => ({ type: 'SET_SPEECH_RATE', payload: rate }),
  setConfidenceThreshold: (val) => ({ type: 'SET_CONFIDENCE_THRESHOLD', payload: val }),
  setShowLandmarks: (val) => ({ type: 'SET_SHOW_LANDMARKS', payload: val }),
};