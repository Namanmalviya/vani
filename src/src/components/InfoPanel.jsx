import React from 'react';

export function InfoPanel({ suggestions, addGestureToSequence, currentGestureInfo }) {
    return (
        <section className="panel gap-6 min-w-[320px]">
            <div className="flex flex-col gap-3">
                <h3 className="text-sm font-medium text-textSecondary tracking-wider uppercase">Suggestions</h3>
                <div className="flex flex-wrap gap-2.5">
                    {suggestions.map(sugg => (
                        <button 
                            key={sugg} 
                            onClick={() => addGestureToSequence(sugg)} 
                            className="bg-transparent border border-borderColor text-textSecondary px-3.5 py-1.5 rounded-full text-sm cursor-pointer transition-all duration-400 hover:bg-white/5 hover:text-textPrimary hover:border-borderLight"
                        >
                            {sugg}
                        </button>
                    ))}
                </div>
            </div>
            
            {/* Conversation History placeholder (Optional to fully implement, originally empty) */}
            <div className="flex flex-col gap-3 flex-grow min-h-[150px]">
                <h3 className="text-sm font-medium text-textSecondary tracking-wider uppercase">Conversation History</h3>
                <div className="bg-black/15 rounded-md border border-borderColor p-5 flex-grow flex flex-col gap-3 overflow-y-auto">
                    {/* <div className="bg-accentPrimary/10 border-l-4 border-accentPrimary p-3 rounded-r-md text-sm text-textPrimary animate-slideIn">History Item</div> */}
                </div>
            </div>
            
            <div className="flex flex-col gap-3">
                <h3 className="text-sm font-medium text-textSecondary tracking-wider uppercase">Detected Gesture Info</h3>
                <div className="flex items-center gap-4 bg-black/20 p-5 rounded-md border border-borderColor transition-all duration-400 hover:bg-black/30 hover:border-borderLight">
                    <span className="text-[2.5rem] p-2.5 bg-white/5 rounded-md shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]">
                        {currentGestureInfo.emblem}
                    </span>
                    <div className="flex flex-col gap-1">
                        <span className="text-[1.2rem] font-semibold text-textPrimary">{currentGestureInfo.name}</span>
                        <span className="text-sm text-textMuted">Confidence: {currentGestureInfo.confidence}</span>
                    </div>
                </div>
                
                <div className="mt-4 bg-black/10 p-4 rounded-md border border-white/5">
                    <h4 className="text-sm text-textSecondary mb-3 uppercase tracking-wider">Supported Signs & Phrases:</h4>
                    <ul className="flex flex-col gap-2 list-none">
                        <li className="text-sm text-textSecondary flex justify-between"><strong className="text-textPrimary font-medium">This is:</strong> 1 Finger (Index)</li>
                        <li className="text-sm text-textSecondary flex justify-between"><strong className="text-textPrimary font-medium">Team Mantissa:</strong> 2 Fingers</li>
                        <li className="text-sm text-textSecondary flex justify-between"><strong className="text-textPrimary font-medium">From:</strong> 3 Fingers</li>
                        <li className="text-sm text-textSecondary flex justify-between"><strong className="text-textPrimary font-medium">Acropolis:</strong> 4 Fingers</li>
                        <li className="text-sm text-textSecondary flex justify-between"><strong className="text-textPrimary font-medium">STOP:</strong> 5 Fingers / Palm Fwd</li>
                        <li className="text-sm text-textSecondary flex justify-between"><strong className="text-textPrimary font-medium">I WANT:</strong> 5 Fingers / Bowl</li>
                        <li className="text-sm text-textSecondary flex justify-between"><strong className="text-textPrimary font-medium">YES:</strong> Closed Fist</li>
                    </ul>
                </div>
            </div>
        </section>
    );
}
