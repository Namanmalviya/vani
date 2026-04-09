import React from 'react';

export function OutputPanel({ sequence, formattedText, onSpeak, onClear }) {
    
    const isPlaceholder = !formattedText || formattedText === "Waiting for gestures...";
    
    return (
        <section className="panel gap-6 justify-between flex-[1.2]">
            <div className="flex justify-between items-center">
                <h2 className="text-base font-medium text-textSecondary tracking-wider uppercase">Live Translation</h2>
                <div className="flex gap-4">
                    <button onClick={() => onSpeak(formattedText)} className="btn secondary" title="Speak Text">🔊 Speak</button>
                    <button onClick={onClear} className="btn secondary" title="Clear Text">🔁 Clear</button>
                </div>
            </div>
            
            <div className="flex-grow flex items-center justify-center p-8 relative">
                {/* Glow behind text */}
                <div className="absolute w-[60%] h-[60%] bg-[radial-gradient(circle,rgba(99,102,241,0.2)_0%,transparent_60%)] -z-0 opacity-50 animate-gentle-pulse pointer-events-none"></div>
                
                <p className={`z-10 text-center transition-all duration-400 font-semibold leading-tight ${isPlaceholder ? 'text-[2rem] text-textMuted font-normal' : 'text-[3.5rem] bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)]'}`}>
                    {formattedText || "Waiting for gestures..."}
                </p>
            </div>
            
            <div className="bg-black/15 p-5 rounded-xl border border-borderColor">
                <h3 className="text-sm text-textSecondary uppercase tracking-wider mb-3">Current Sequence:</h3>
                <div className="flex flex-wrap gap-2.5 min-h-[34px]">
                    {sequence.map((gesture, idx) => (
                        <span key={`${gesture}-${idx}`} className="bg-accentPrimary/15 text-indigo-100 border border-accentPrimary/30 px-3.5 py-1.5 rounded-full text-sm font-medium animate-popIn">
                            {gesture}
                        </span>
                    ))}
                </div>
            </div>
        </section>
    );
}
