"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function SpindleCoreMesh() {
  const outerRing = useRef<THREE.Mesh>(null);
  const innerRing = useRef<THREE.Mesh>(null);
  const toolCone = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (outerRing.current) {
      outerRing.current.rotation.z += delta * 0.22;
    }
    if (innerRing.current) {
      innerRing.current.rotation.z -= delta * 0.35;
    }
    if (toolCone.current) {
      toolCone.current.rotation.y += delta * 0.45;
    }
  });

  return (
    <group position={[1.45, 0.05, 0]} rotation={[0.25, -0.3, 0]}>
      <mesh ref={outerRing}>
        <torusGeometry args={[1.65, 0.025, 16, 72]} />
        <meshStandardMaterial
          color="#06b6d4"
          emissive="#06b6d4"
          emissiveIntensity={0.55}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={innerRing} rotation={[0.45, 0.2, 0]}>
        <torusGeometry args={[1.28, 0.018, 16, 64]} />
        <meshStandardMaterial
          color="#3b82f6"
          emissive="#2563eb"
          emissiveIntensity={0.5}
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>
      <group ref={toolCone}>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.72, 32]} />
          <meshStandardMaterial color="#1e293b" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[0.24, 0.11, 0.36, 28]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.94} roughness={0.14} />
        </mesh>
        <mesh position={[0, -0.44, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.42, 16]} />
          <meshStandardMaterial color="#38bdf8" metalness={0.85} roughness={0.18} />
        </mesh>
      </group>
    </group>
  );
}

export function HeroAmbientCanvas() {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setSupported(Boolean(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"))));
    } catch {
      setSupported(false);
    }
  }, []);

  if (!supported) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_40%,rgba(6,182,212,0.18),transparent_45%)]"
      />
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-75">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 5.2], fov: 42 }}>
        <ambientLight intensity={0.45} />
        <directionalLight position={[4, 5, 5]} intensity={1.7} color="#e2e8f0" />
        <pointLight position={[-3, -2, 3]} intensity={1.1} color="#06b6d4" />
        <SpindleCoreMesh />
      </Canvas>
    </div>
  );
}
