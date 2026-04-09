/**
 * Gesture Recognition via MediaPipe Hands
 */

export class GestureRecognizer {
    constructor() {
        this.lastGesture = null;
        this.gestureConsecutiveFrames = 0;
        this.REQUIRED_FRAMES = 10; // Debounce threshold (approx 30fps -> 0.3s)
        
        // Emblems mapping
        this.emblems = {
            "HELLO": "👋",
            "STOP": "✋",
            "YES": "✊",
            "I WANT": "🤲",
            "This is": "1️⃣",
            "Team Mantissa": "2️⃣",
            "From": "3️⃣",
            "Acropolis": "4️⃣",
            "None": "👀"
        };
    }

    /**
     * Helper to compute 3D distance between two landmarks
     */
    getDistance(lm1, lm2) {
        const dx = lm1.x - lm2.x;
        const dy = lm1.y - lm2.y;
        const dz = lm1.z - lm2.z;
        return Math.sqrt(dx*dx + dy*dy + dz*dz);
    }

    /**
     * Determines if a regular finger is "open" based on the distance 
     * from the fingertip to the wrist vs the PIP joint to the wrist.
     */
    isFingerOpen(landmarks, tipIdx, pipIdx) {
        const wrist = landmarks[0];
        const tip = landmarks[tipIdx];
        const pip = landmarks[pipIdx];
        
        // If tip is further from wrist than PIP, finger is extended
        return this.getDistance(tip, wrist) > this.getDistance(pip, wrist);
    }

    /**
     * Detects if thumb is open by ensuring it extends away from the palm,
     * specifically using 2D distance to prevent false positives when the thumb 
     * is folded over the palm (which causes a large Z-axis depth displacement).
     */
    isThumbOpen(landmarks) {
        const thumbTip = landmarks[4];
        const thumbIp = landmarks[3];
        const indexMcp = landmarks[5];
        const pinkyMcp = landmarks[17];
        
        // Helper for 2D distance ignoring camera Z depth
        const get2DDistance = (lm1, lm2) => {
            const dx = lm1.x - lm2.x;
            const dy = lm1.y - lm2.y;
            return Math.sqrt(dx * dx + dy * dy);
        };
        
        // 1. Is the thumb pointing UPWARD? (tip is further from wrist than the index knuckles are)
        const wrist = landmarks[0];
        const isUpwardlyExtended = get2DDistance(thumbTip, wrist) > get2DDistance(indexMcp, wrist);
        
        // 2. Is the thumb pointing OUTWARD? (tip is further from pinky than index is)
        const palmWidth = get2DDistance(indexMcp, pinkyMcp);
        const distanceToPinky = get2DDistance(thumbTip, pinkyMcp);
        const isOutwardlyExtended = distanceToPinky > palmWidth;
        
        // A thumb is definitively "open" if it is reaching higher than the palm knuckles
        // AND isn't collapsed inward across the palm face.
        return isUpwardlyExtended && isOutwardlyExtended;
    }

    /**
     * Detect heuristic for hand gestures using the 21 landmarks
     */
    classifyGesture(landmarks) {
        const thumbOpen = this.isThumbOpen(landmarks);
        const indexOpen = this.isFingerOpen(landmarks, 8, 6);
        const middleOpen = this.isFingerOpen(landmarks, 12, 10);
        const ringOpen = this.isFingerOpen(landmarks, 16, 14);
        const pinkyOpen = this.isFingerOpen(landmarks, 20, 18);

        // 1 Finger (Index)
        if (indexOpen && !middleOpen && !ringOpen && !pinkyOpen) {
            return "This is";
        }
        
        // 2 Fingers (Index, Middle)
        if (indexOpen && middleOpen && !ringOpen && !pinkyOpen) {
            return "Team Mantissa";
        }
        
        // 3 Fingers (Index, Middle, Ring)
        if (indexOpen && middleOpen && ringOpen && !pinkyOpen) {
            return "From";
        }
        
        // 4 Fingers (Index, Middle, Ring, Pinky) - thumb doesn't matter too much but usually closed
        if (indexOpen && middleOpen && ringOpen && pinkyOpen && !thumbOpen) {
            return "Acropolis";
        }

        const openFingersCount = [thumbOpen, indexOpen, middleOpen, ringOpen, pinkyOpen].filter(v => v).length;

        // YES: Fist - all fingers closed (thumb can be resting, so allow <= 1 open)
        if (openFingersCount === 0 || (openFingersCount === 1 && thumbOpen && !indexOpen && !middleOpen)) {
            return "YES";
        }
        
        // STOP / 5 Fingers: All fingers open (5)
        if (thumbOpen && indexOpen && middleOpen && ringOpen && pinkyOpen) {
            // Distinguish STOP vs I WANT based on orientation
            const avgTipY = (landmarks[8].y + landmarks[12].y) / 2;
            const avgMcpY = (landmarks[5].y + landmarks[9].y) / 2;
            
            // If fingers are pointing upwards (Y axis is inverted, so tip Y < mcp Y)
            // This represents a "palm forward" / STOP gesture
            if (avgTipY < avgMcpY) {
                return "STOP"; 
            } else {
                // If fingers are lateral or pointing forward/down (bowl shape)
                return "I WANT";
            }
        }
        
        return "None";
    }

    processLandmarks(landmarks) {
        const detected = this.classifyGesture(landmarks);
        
        // Debouncing logic for stability
        if (detected === this.lastGesture) {
            this.gestureConsecutiveFrames++;
            if (this.gestureConsecutiveFrames === this.REQUIRED_FRAMES) {
                // Return definitive gesture
                return {
                    name: detected,
                    emblem: this.emblems[detected] || "👀",
                    confidence: "High (Frames verified)",
                    provisional: false
                };
            }
        } else {
            this.lastGesture = detected;
            this.gestureConsecutiveFrames = 1;
        }

        return {
            name: detected, // Provisional
            provisional: true,
            emblem: this.emblems[detected] || "👀",
            confidence: "Detecting..."
        };
    }
}
