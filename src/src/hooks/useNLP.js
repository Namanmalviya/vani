import { useState, useCallback, useRef } from 'react';

const completionsMap = {
    "I WANT": ["COFFEE", "WATER", "HELP"],
    "HELLO": ["HOW ARE YOU", "NICE TO MEET YOU"],
    "HOW ARE YOU": ["I AM GOOD", "I AM BAD"],
};

const grammarCorrections = {
    "HELLO YES": "Hello, yes.",
    "NO I WANT": "No, I want",
    "HELLO I WANT": "Hello, I want",
};

export function useNLP() {
    const [sequence, setSequence] = useState([]);
    const synthRef = useRef(window.speechSynthesis);

    const getSuggestions = useCallback((currentSeq) => {
        if (currentSeq.length === 0) {
            return ["HELLO", "I WANT"]; // Default suggestions
        }
        const lastGesture = currentSeq[currentSeq.length - 1];
        return completionsMap[lastGesture] || [];
    }, []);

    const speak = useCallback((text) => {
        if (!text || text === "Waiting for gestures...") return;
        
        if (synthRef.current.speaking) {
            console.warn("SpeechSynthesis already speaking");
        }

        const utterThis = new SpeechSynthesisUtterance(text);
        utterThis.pitch = 1;
        utterThis.rate = 1;
        synthRef.current.speak(utterThis);
        
        return text;
    }, []);

    const addGestureToSequence = useCallback((gestureName) => {
        if (gestureName === "None" || gestureName === "Detecting...") return;
        
        setSequence(prev => {
            // Prevent immediate duplicates
            if (prev.length > 0 && prev[prev.length - 1] === gestureName) {
                return prev; 
            }
            const newSeq = [...prev, gestureName];
            speak(gestureName);
            return newSeq;
        });
    }, [speak]);

    const clearSequence = useCallback(() => {
        setSequence([]);
    }, []);

    const getFormattedSentence = useCallback((seq) => {
        if (seq.length === 0) return "";
        let sentence = seq.join(" ");
        
        for (const [key, val] of Object.entries(grammarCorrections)) {
            if (sentence.includes(key)) {
                sentence = sentence.replace(key, val);
            }
        }
        return sentence;
    }, []);

    return {
        sequence,
        addGestureToSequence,
        clearSequence,
        suggestions: getSuggestions(sequence),
        formattedText: getFormattedSentence(sequence),
        speak
    };
}
