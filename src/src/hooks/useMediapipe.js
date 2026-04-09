import { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

export function useMediapipe() {
    const [isReady, setIsReady] = useState(false);
    const [statusText, setStatusText] = useState("Loading AI models...");
    const landmarkerRef = useRef(null);

    useEffect(() => {
        let isMounted = true;
        async function initialize() {
            try {
                const vision = await FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.12/wasm"
                );
                
                const landmarker = await HandLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
                        delegate: "GPU"
                    },
                    runningMode: "VIDEO",
                    numHands: 2,
                    minHandDetectionConfidence: 0.5,
                    minHandPresenceConfidence: 0.5,
                    minTrackingConfidence: 0.5
                });
                
                if (isMounted) {
                    landmarkerRef.current = landmarker;
                    setIsReady(true);
                    setStatusText("AI Ready. Start Camera.");
                }
            } catch (err) {
                console.error("Error loading MediaPipe:", err);
                if (isMounted) {
                    setStatusText("Error loading AI");
                }
            }
        }

        initialize();
        return () => { isMounted = false; };
    }, []);

    return {
        handLandmarker: landmarkerRef.current,
        isReady,
        statusText
    };
}
