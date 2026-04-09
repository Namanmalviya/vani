import React, { useEffect, useRef, useState } from 'react';
import { HandLandmarker } from '@mediapipe/tasks-vision';
import { GestureRecognizer } from '../lib/gestureRecognizer';
import { drawConnectors, drawLandmarks } from '../lib/drawingUtils';

export function CameraPanel({ isOnline, landmarker, onGestureDetected }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [warningMsg, setWarningMsg] = useState('No hand detected / Move closer');
  const [showWarning, setShowWarning] = useState(false);
  const recognizer = useRef(new GestureRecognizer());
  const reqId = useRef(null);
  const lastVideoTime = useRef(-1);

  // Handle camera start/stop
  useEffect(() => {
    let stream = null;
    if (isOnline && videoRef.current) {
      navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" }
      }).then(s => {
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = stream;
      }).catch(err => {
        console.error("Camera access error:", err);
      });
    } else if (!isOnline && videoRef.current) {
        if (videoRef.current.srcObject) {
            videoRef.current.srcObject.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
        setShowWarning(false);
    }
    
    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, [isOnline]);

  // Main Prediction loop
  const predictWebcam = () => {
    if (!videoRef.current || !canvasRef.current || !isOnline || !landmarker) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Set canvas matching video size exactly
    if (video.videoWidth > 0 && video.videoHeight > 0) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        let startTimeMs = performance.now();
        if (lastVideoTime.current !== video.currentTime) {
            lastVideoTime.current = video.currentTime;
            
            const results = landmarker.detectForVideo(video, startTimeMs);
            
            ctx.save();
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            if (results.landmarks && results.landmarks.length > 0) {
                setShowWarning(false);
                
                for (const landmarks of results.landmarks) {
                    drawConnectors(ctx, landmarks, HandLandmarker.HAND_CONNECTIONS, {
                        color: "#3B82F6",
                        lineWidth: 3
                    });
                    drawLandmarks(ctx, landmarks, { color: "#10B981", lineWidth: 2, radius: 4 });
                }
                
                // Classify gesture
                const detectedInfo = recognizer.current.processLandmarks(results.landmarks[0]);
                onGestureDetected(detectedInfo);

            } else {
                setShowWarning(true);
                onGestureDetected({
                  name: "None",
                  provisional: true,
                  emblem: "👀",
                  confidence: "Detecting..."
                });
            }
            ctx.restore();
        }
    }
    
    reqId.current = requestAnimationFrame(predictWebcam);
  };

  useEffect(() => {
    if (isOnline) {
      reqId.current = requestAnimationFrame(predictWebcam);
    } else {
      if (reqId.current) cancelAnimationFrame(reqId.current);
    }
    return () => {
      if (reqId.current) cancelAnimationFrame(reqId.current);
    };
  }, [isOnline, landmarker, onGestureDetected]);

  return (
    <section className="panel flex justify-center items-center p-4">
      <div className="relative w-full h-full rounded-xl overflow-hidden bg-black shadow-[inset_0_0_40px_rgba(0,0,0,0.8)] min-h-[300px]">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          onLoadedData={predictWebcam}
          className="w-full h-full object-cover -scale-x-100 absolute top-0 left-0"
        />
        <canvas 
          ref={canvasRef} 
          className="w-full h-full object-cover -scale-x-100 absolute top-0 left-0" 
        />
        
        <div className={`absolute bottom-6 left-1/2 -translate-x-1/2 bg-accentDanger/15 text-red-300 px-5 py-2.5 rounded-full border border-accentDanger/30 font-medium backdrop-blur-md transition-all duration-400 shadow-[0_4px_20px_rgba(239,68,68,0.2)] ${showWarning ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2.5 pointer-events-none'}`}>
            {warningMsg}
        </div>
      </div>
    </section>
  );
}
