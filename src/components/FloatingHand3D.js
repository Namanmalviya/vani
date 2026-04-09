// src/components/FloatingHand3D.js
// Three.js animated 3D hand visualization for hero section
import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, Torus, Ring } from '@react-three/drei';
import * as THREE from 'three';

// Animated glowing orb
function GlowOrb({ position, color, size = 1 }) {
  const meshRef = useRef();
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.3;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    }
  });
  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <mesh ref={meshRef} position={position}>
        <sphereGeometry args={[size, 32, 32]} />
        <MeshDistortMaterial
          color={color}
          distort={0.4}
          speed={2}
          roughness={0}
          metalness={0.5}
          transparent
          opacity={0.7}
          emissive={color}
          emissiveIntensity={0.3}
        />
      </mesh>
    </Float>
  );
}

// Rotating ring
function OrbitRing({ radius, color, speed = 1, tilt = 0 }) {
  const ref = useRef();
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.z = state.clock.elapsedTime * speed;
    }
  });
  return (
    <mesh ref={ref} rotation={[tilt, 0, 0]}>
      <torusGeometry args={[radius, 0.02, 8, 64]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} transparent opacity={0.5} />
    </mesh>
  );
}

// Main hand landmark wireframe representation
function HandWireframe() {
  const ref = useRef();

  // Simplified hand skeleton points
  const joints = useMemo(() => [
    // Wrist
    [0, 0, 0],
    // Thumb
    [-0.3, 0.2, 0], [-0.45, 0.4, 0], [-0.55, 0.6, 0], [-0.6, 0.75, 0],
    // Index
    [-0.1, 0.5, 0], [-0.1, 0.75, 0], [-0.1, 0.9, 0], [-0.1, 1.05, 0],
    // Middle
    [0.05, 0.52, 0], [0.05, 0.8, 0], [0.05, 0.95, 0], [0.05, 1.1, 0],
    // Ring
    [0.2, 0.5, 0], [0.2, 0.75, 0], [0.2, 0.9, 0], [0.2, 1.0, 0],
    // Pinky
    [0.35, 0.45, 0], [0.35, 0.65, 0], [0.35, 0.78, 0], [0.35, 0.88, 0],
  ], []);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.3;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
      ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <group ref={ref} scale={1.2}>
      {joints.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[i === 0 ? 0.07 : [4,8,12,16,20].includes(i) ? 0.06 : 0.04, 8, 8]} />
          <meshStandardMaterial
            color={[4,8,12,16,20].includes(i) ? '#06ffd4' : '#00d4ff'}
            emissive={[4,8,12,16,20].includes(i) ? '#06ffd4' : '#00d4ff'}
            emissiveIntensity={1}
            transparent
            opacity={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}

// Floating data nodes
function DataNodes() {
  const nodes = useMemo(() =>
    Array.from({ length: 12 }, (_, i) => ({
      position: [
        (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 2,
      ],
      color: Math.random() > 0.5 ? '#00d4ff' : '#8b5cf6',
      size: Math.random() * 0.05 + 0.02,
      speed: Math.random() * 0.5 + 0.2,
    })), []
  );

  return (
    <>
      {nodes.map((n, i) => (
        <Float key={i} speed={n.speed} floatIntensity={0.5}>
          <mesh position={n.position}>
            <boxGeometry args={[n.size, n.size, n.size]} />
            <meshStandardMaterial color={n.color} emissive={n.color} emissiveIntensity={2} />
          </mesh>
        </Float>
      ))}
    </>
  );
}

export default function FloatingHand3D({ className = '' }) {
  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas camera={{ position: [0, 0.5, 3], fov: 50 }}>
        <ambientLight intensity={0.2} />
        <pointLight position={[2, 2, 2]} color="#00d4ff" intensity={2} />
        <pointLight position={[-2, -2, -2]} color="#8b5cf6" intensity={1.5} />
        <pointLight position={[0, 3, 0]} color="#06ffd4" intensity={1} />

        <HandWireframe />
        <DataNodes />

        <GlowOrb position={[-2, 1.5, -1]} color="#00d4ff" size={0.15} />
        <GlowOrb position={[2, -1, -1]} color="#8b5cf6" size={0.12} />
        <GlowOrb position={[1.5, 2, -0.5]} color="#06ffd4" size={0.1} />

        <OrbitRing radius={1.8} color="#00d4ff" speed={0.3} tilt={Math.PI / 6} />
        <OrbitRing radius={2.2} color="#8b5cf6" speed={-0.2} tilt={Math.PI / 3} />
      </Canvas>
    </div>
  );
}