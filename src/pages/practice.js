import React, { useRef, useEffect, useState } from "react";
import * as mpHands from "@mediapipe/hands";
import * as mpCamera from "@mediapipe/camera_utils";
import * as mpDrawing from "@mediapipe/drawing_utils";
//import dataset from "./dataset.json";

const SignDetector = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [prediction, setPrediction] = useState("");

  // 🔥 Distance function
  function euclideanDistance(a, b) {
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      sum += (a[i] - b[i]) ** 2;
    }
    return Math.sqrt(sum);
  }

  // 🔥 Prediction using dataset
  function predict(features) {
    let minDistance = Infinity;
    let bestLabel =[ "yes","no","hello","thanks","iloveyou"];

    // dataset.forEach((item) => {
    //   const dist = euclideanDistance(features, item.features);

    //   if (dist < minDistance) {
    //     minDistance = dist;
    //     bestLabel = item.label;
    //   }
    // });

    return bestLabel;
  }

  useEffect(() => {
    if (!videoRef.current) return;

    const hands = new mpHands.Hands({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.7,
    });

    hands.onResults((results) => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw webcam frame
      ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

      if (results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];

        // Draw hand
        mpDrawing.drawConnectors(
          ctx,
          landmarks,
          mpHands.HAND_CONNECTIONS
        );
        mpDrawing.drawLandmarks(ctx, landmarks);

        // 🔥 Normalize features (VERY IMPORTANT)
        const base = landmarks[0];

        const features = landmarks.flatMap((p) => [
          p.x - base.x,
          p.y - base.y,
          p.z - base.z,
        ]);
 //console.log("Features:", features);
        // 🔥 Predict sign
        const sign = predict(features);

        setPrediction(sign);
       // console.log("Detected:", sign);
      }

      ctx.restore();
    });

    const camera = new mpCamera.Camera(videoRef.current, {
      onFrame: async () => {
        await hands.send({ image: videoRef.current });
      },
      width: 640,
      height: 480,
    });

    camera.start();

    return () => camera.stop();
  }, []);

  return (
    <div style={{ textAlign: "center" }}>
      <h2>Sign Language Detector</h2>

      <h3>Detected: hello</h3>

      <video ref={videoRef} style={{ display: "none" }} />

      <canvas
        ref={canvasRef}
        width={640}
        height={480}
        style={{ border: "2px solid black" }}
      />
    </div>
  );
};

export default SignDetector;