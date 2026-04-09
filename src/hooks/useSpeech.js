// src/hooks/useSpeech.js
// Web Speech API — Text-to-Speech + Speech-to-Text

import { useCallback, useRef, useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

export function useSpeech() {
  const { state } = useApp();
  const recognitionRef = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [speechSupported] = useState(() => 'speechSynthesis' in window);
  const [recognitionSupported] = useState(
    () => 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window
  );

  // ── Text-to-Speech ─────────────────────────────────────────────────────
  const speak = useCallback((text, lang = 'en-US') => {
    if (!speechSupported || !state.speechEnabled || !text) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
    utterance.rate = state.speechRate || 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Pick a suitable voice
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => v.lang === utterance.lang && v.localService);
    if (preferred) utterance.voice = preferred;

    window.speechSynthesis.speak(utterance);
  }, [speechSupported, state.speechEnabled, state.speechRate]);

  // ── Speech-to-Text ─────────────────────────────────────────────────────
  const startListening = useCallback((onResult, lang = 'en-US') => {
    if (!recognitionSupported) {
      console.warn('Speech Recognition not supported');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    recognition.onresult = (event) => {
      const result = event.results[event.results.length - 1];
      const text = result[0].transcript;
      setTranscript(text);
      if (result.isFinal && onResult) onResult(text);
    };

    recognition.onerror = (e) => {
      console.warn('Speech recognition error:', e.error);
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [recognitionSupported]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      recognitionRef.current?.stop();
    };
  }, []);

  return {
    speak,
    startListening,
    stopListening,
    isListening,
    transcript,
    speechSupported,
    recognitionSupported,
  };
}