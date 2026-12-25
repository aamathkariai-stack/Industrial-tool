"use client";

import React, { Component, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Center, OrbitControls, useGLTF } from "@react-three/drei";

interface GlbModelViewerProps {
  glbUrl: string;
  title: string;
  fallback: React.ReactNode;
}

class GlbErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function LoadedGlbScene({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return (
    <Center>
      <primitive object={scene} />
    </Center>
  );
}

/**
 * Production GLB/glTF Viewer Slot
 * Ready to render Draco-compressed GLB files from S3/CDN once
 * asset manifests switch from `procedural_illustrative` to `glb_asset`.
 */
export function GlbModelViewer({ glbUrl, title, fallback }: GlbModelViewerProps) {
  return (
    <GlbErrorBoundary fallback={fallback}>
      <div
        className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#070b13]"
        role="img"
        aria-label={`Interactive 3D model viewer for ${title}`}
      >
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [2.2, 1.6, 2.6], fov: 40 }}
        >
          <color attach="background" args={["#070b13"]} />
          <ambientLight intensity={0.65} />
          <directionalLight position={[4, 6, 4]} intensity={1.9} color="#e2e8f0" />
          <directionalLight position={[-4, 2, -3]} intensity={0.9} color="#38bdf8" />
          <Suspense fallback={null}>
            <LoadedGlbScene url={glbUrl} />
          </Suspense>
          <OrbitControls enablePan={false} enableDamping dampingFactor={0.08} />
        </Canvas>
      </div>
    </GlbErrorBoundary>
  );
}
