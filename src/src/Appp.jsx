import React, { useState } from 'react';
import { Header } from './components/Header';
import { CameraPanel } from './components/CameraPanel';
import { OutputPanel } from './components/OutputPanel';
import { InfoPanel } from './components/InfoPanel';
import { useMediapipe } from './hooks/useMediapipe';
import { useNLP } from './hooks/useNLP';

export default function App() {
  const { handLandmarker, isReady, statusText } = useMediapipe();
  const { sequence, suggestions, formattedText, speak, addGestureToSequence, clearSequence } = useNLP();
  
  const [isOnline, setIsOnline] = useState(false);
  const [currentGestureInfo, setCurrentGestureInfo] = useState({ name: "None", confidence: "--", emblem: "👀" });

  const handleToggleCamera = () => {
    if (!isReady) {
      alert("Please wait for the AI to finish loading.");
      return;
    }
    setIsOnline(!isOnline);
  };

  const handleGestureDetected = (info) => {
    setCurrentGestureInfo({
      name: info.name,
      confidence: info.confidence,
      emblem: info.emblem
    });
    
    if (!info.provisional && info.name !== "None") {
      addGestureToSequence(info.name);
    }
  };

  return (
    <div className="flex flex-col h-screen p-6 gap-6 mt-20">
      <Header 
        isOnline={isOnline} 
        isDetecting={!isReady}
        statusText={isOnline ? "Camera Online" : statusText} 
        onToggleCamera={handleToggleCamera} 
      />
      
      <main className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr_320px] gap-6 flex-grow min-h-0">
        <CameraPanel 
          isOnline={isOnline} 
          landmarker={handLandmarker} 
          onGestureDetected={handleGestureDetected} 
        />
        
        <OutputPanel 
          sequence={sequence}
          formattedText={formattedText}
          onSpeak={speak}
          onClear={clearSequence}
        />
        
        <InfoPanel 
          suggestions={suggestions}
          addGestureToSequence={addGestureToSequence}
          currentGestureInfo={currentGestureInfo}
        />
      </main>
    </div>
  );
}
