import React from 'react';

export function Header({ isOnline, isDetecting, statusText, onToggleCamera }) {
  let dotClass = "w-2 h-2 rounded-full transition-all duration-300 bg-textMuted";
  if (isDetecting) {
    dotClass = "w-2 h-2 rounded-full transition-all duration-300 bg-accentWarning animate-pulse-dot shadow-[0_0_12px_var(--accentWarning)]";
  } else if (isOnline) {
    dotClass = "w-2 h-2 rounded-full transition-all duration-300 bg-accentSuccess shadow-[0_0_12px_#10b981]";
  }

  return (
    <header className="flex justify-between items-center px-8 py-4 bg-bgPanel backdrop-blur-xl border border-borderColor rounded-xl shadow-glass transition-all duration-400 hover:border-borderLight">
      <div className="text-[1.4rem] font-semibold flex items-center gap-3 tracking-tighter">
        <span className="text-[1.2rem] animate-gentle-bounce">✨</span> SignBridge
      </div>
      <div className="flex items-center gap-6">
        <button 
          onClick={onToggleCamera} 
          className={`btn ${isOnline ? 'secondary' : 'primary'}`}
        >
          {isOnline ? "⏹ Stop Camera" : "▶️ Start Camera"}
        </button>
        <div className="flex items-center gap-2.5 text-sm font-medium text-textSecondary px-4 py-2 bg-black/20 rounded-full border border-borderColor">
          <span className={dotClass}></span>
          <span>{statusText}</span>
        </div>
      </div>
    </header>
  );
}
