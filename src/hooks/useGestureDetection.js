//javascript
// src/hooks/useGestureDetection.js

import axios from 'axios';
import { useEffect, useRef, useCallback, useState } from 'react';
import { useApp, actions } from '../context/AppContext';

const ML_URL = process.env.REACT_APP_ML_URL || 'http://localhost:8000';

const GESTURE_DEBOUNCE_MS = 1200;
const MIN_CONFIDENCE = 0.55;

export function useGestureDetection({ canvasRef, videoRef, enabled = true }) {
  const { state, dispatch } = useApp();

  const handsRef = useRef(null);
  const cameraRef = useRef(null);
  const animFrameRef = useRef(null);
  const lastGestureRef = useRef({ gesture: null, timestamp: 0 });

  const [isInitialized, setIsInitialized] = useState(false);
  const [handDetected, setHandDetected] = useState(false);
  const [fps, setFps] = useState(0);

  const fpsRef = useRef({ count: 0, last: Date.now() });

  // ───────────────── DRAW LANDMARKS ─────────────────
  const drawLandmarks = useCallback((landmarks, canvas) => {
    if (!canvas || !state.showLandmarks) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const CONNECTIONS = [
      [0,1],[1,2],[2,3],[3,4],
      [0,5],[5,6],[6,7],[7,8],
      [0,9],[9,10],[10,11],[11,12],
      [0,13],[13,14],[14,15],[15,16],
      [0,17],[17,18],[18,19],[19,20],
      [5,9],[9,13],[13,17],
    ];

    const W = canvas.width, H = canvas.height;

    ctx.strokeStyle = 'rgba(0, 212, 255, 0.7)';
    ctx.lineWidth = 2;

    CONNECTIONS.forEach(([a, b]) => {
      const pA = landmarks[a], pB = landmarks[b];
      ctx.beginPath();
      ctx.moveTo(pA.x * W, pA.y * H);
      ctx.lineTo(pB.x * W, pB.y * H);
      ctx.stroke();
    });

    landmarks.forEach((pt, i) => {
      const x = pt.x * W, y = pt.y * H;
      const isTip = [4, 8, 12, 16, 20].includes(i);

      ctx.beginPath();
      ctx.arc(x, y, isTip ? 7 : 4, 0, Math.PI * 2);
      ctx.fillStyle = isTip ? 'rgba(6,255,212,0.9)' : 'rgba(0,212,255,0.8)';
      ctx.fill();
    });
  }, [state.showLandmarks]);

  // ───────────────── ML PREDICTION ─────────────────
  const predictGesture = useCallback(async (landmarks) => {
    try {
      const landmarkArray = landmarks.map(lm => [lm.x, lm.y, lm.z]);

      const response = await axios.post(`http://localhost:5000/landmarks`, {
        landmarks: landmarkArray
      });

      const data = response.data;
     console.log('ML Prediction:', data);
      if (
        data.gesture &&
        data.gesture !== 'none' &&
        data.confidence >= (state.confidenceThreshold || MIN_CONFIDENCE)
      ) {
        const now = Date.now();
        const last = lastGestureRef.current;

        if (
          data.gesture !== last.gesture ||
          now - last.timestamp > GESTURE_DEBOUNCE_MS
        ) {
          lastGestureRef.current = { gesture: data.gesture, timestamp: now };

          dispatch(actions.setGesture({ ...data, timestamp: now }));
          dispatch(actions.addGesture({
            gesture: data.gesture,
            confidence: data.confidence,
            timestamp: now
          }));
        }
      }
    } catch (err) {
      // silent fail
    }
  }, [dispatch, state.confidenceThreshold]);

  // ───────────────── RESULTS HANDLER ─────────────────
  const onResults = useCallback((results) => {
    fpsRef.current.count++;
    const now = Date.now();

    if (now - fpsRef.current.last >= 1000) {
      setFps(fpsRef.current.count);
      fpsRef.current = { count: 0, last: now };
    }

    const canvas = canvasRef?.current;

    if (results.multiHandLandmarks?.length > 0) {
      const landmarks = results.multiHandLandmarks[0];
      setHandDetected(true);

      drawLandmarks(landmarks, canvas);
      predictGesture(landmarks);

    } else {
      setHandDetected(false);
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, [canvasRef, drawLandmarks, predictGesture]);

  // ───────────────── INIT MEDIAPIPE ─────────────────
  useEffect(() => {
    if (!enabled || !videoRef?.current) return;
    if (handsRef.current) return; // prevent re-init

    let active = true;

    const init = async () => {
      try {
        const { Hands } = await import('@mediapipe/hands');
        const { Camera } = await import('@mediapipe/camera_utils');

        if (!active) return;

        const hands = new Hands({
          locateFile: (file) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.7,
          minTrackingConfidence: 0.5,
        });

        hands.onResults(onResults);
        handsRef.current = hands;

        const camera = new Camera(videoRef.current, {
          onFrame: async () => {
            if (!active || !handsRef.current || !videoRef.current) return;

            try {
              await handsRef.current.send({ image: videoRef.current });
            } catch (e) {
              // ignore after close
            }
          },
          width: 640,
          height: 480,
        });

        await camera.start();
        cameraRef.current = camera;

        setIsInitialized(true);

      } catch (err) {
        console.warn('MediaPipe init failed:', err.message);
        setIsInitialized(true);
      }
    };

    init();

    // ───────────── CLEANUP (CRITICAL FIX) ─────────────
    return () => {
      active = false;

      if (cameraRef.current) {
        cameraRef.current.stop();
        cameraRef.current = null;
      }

      if (handsRef.current) {
        handsRef.current.close();
        handsRef.current = null;
      }

      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };

  }, [enabled, videoRef, onResults]);

  return { isInitialized, handDetected, fps };
}

