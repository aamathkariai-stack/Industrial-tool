"use client";

import React, { Component, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Grid3X3, Pause, Play, RotateCcw } from "lucide-react";
import type { AssetManifest, ProceduralPreset } from "@/lib/asset-manifest";
import { GlbModelViewer } from "@/components/three/GlbModelViewer";
import { cn } from "@/lib/cn";

class PreviewErrorBoundary extends Component<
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
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

function Bt40HydraulicChuckMesh({ wireframe }: { wireframe: boolean }) {
  return (
    <group rotation={[0.1, 0.3, 0]} position={[0, 0.1, 0]}>
      {/* BT40 Taper Shank */}
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.24, 0.36, 0.62, 32]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.92}
          roughness={0.18}
          wireframe={wireframe}
        />
      </mesh>
      {/* Retention Knob */}
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.09, 0.12, 0.2, 24]} />
        <meshStandardMaterial
          color="#475569"
          metalness={0.85}
          roughness={0.3}
          wireframe={wireframe}
        />
      </mesh>
      {/* V-Flange Collar */}
      <mesh position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.52, 0.52, 0.18, 36]} />
        <meshStandardMaterial
          color="#1e293b"
          metalness={0.84}
          roughness={0.28}
          wireframe={wireframe}
        />
      </mesh>
      {/* Cyan Balance Accent Groove */}
      <mesh position={[0, 0.26, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.525, 0.015, 12, 48]} />
        <meshStandardMaterial
          color="#06b6d4"
          emissive="#06b6d4"
          emissiveIntensity={0.6}
          wireframe={wireframe}
        />
      </mesh>
      {/* Hydraulic Expansion Body */}
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[0.31, 0.25, 0.78, 32]} />
        <meshStandardMaterial
          color="#334155"
          metalness={0.88}
          roughness={0.22}
          wireframe={wireframe}
        />
      </mesh>
      {/* Clamped Solid Carbide End Mill */}
      <mesh position={[0, -0.92, 0]}>
        <cylinderGeometry args={[0.095, 0.095, 0.65, 24]} />
        <meshStandardMaterial
          color="#f59e0b"
          metalness={0.9}
          roughness={0.2}
          wireframe={wireframe}
        />
      </mesh>
    </group>
  );
}

function Bt40ShrinkFitMesh({ wireframe }: { wireframe: boolean }) {
  return (
    <group rotation={[0.1, -0.25, 0]} position={[0, 0.1, 0]}>
      {/* BT40 Taper */}
      <mesh position={[0, 0.68, 0]}>
        <cylinderGeometry args={[0.24, 0.36, 0.6, 32]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.94}
          roughness={0.16}
          wireframe={wireframe}
        />
      </mesh>
      {/* Flange */}
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.16, 36]} />
        <meshStandardMaterial
          color="#0f172a"
          metalness={0.82}
          roughness={0.32}
          wireframe={wireframe}
        />
      </mesh>
      {/* Slim 3° Thermal Nose Contour */}
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[0.27, 0.17, 1.15, 32]} />
        <meshStandardMaterial
          color="#3b82f6"
          metalness={0.8}
          roughness={0.24}
          wireframe={wireframe}
        />
      </mesh>
      {/* Carbide Cutter */}
      <mesh position={[0, -1.16, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.5, 24]} />
        <meshStandardMaterial
          color="#38bdf8"
          metalness={0.92}
          roughness={0.18}
          wireframe={wireframe}
        />
      </mesh>
    </group>
  );
}

function ZeroPointViseMesh({ wireframe }: { wireframe: boolean }) {
  return (
    <group position={[0, -0.2, 0]} rotation={[0.05, 0.35, 0]}>
      {/* Base Zero-Point Plate */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[1.9, 0.16, 1.25]} />
        <meshStandardMaterial
          color="#1e293b"
          metalness={0.82}
          roughness={0.3}
          wireframe={wireframe}
        />
      </mesh>
      {/* Pull-Stud Accent Pins */}
      {[
        [-0.72, -0.4],
        [0.72, -0.4],
        [-0.72, 0.4],
        [0.72, 0.4],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, -0.05, z]}>
          <cylinderGeometry args={[0.08, 0.06, 0.12, 20]} />
          <meshStandardMaterial
            color="#06b6d4"
            metalness={0.9}
            roughness={0.2}
            wireframe={wireframe}
          />
        </mesh>
      ))}
      {/* Fixed Centering Rails */}
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[1.55, 0.18, 0.85]} />
        <meshStandardMaterial
          color="#334155"
          metalness={0.86}
          roughness={0.25}
          wireframe={wireframe}
        />
      </mesh>
      {/* Left & Right Self-Centering Jaws */}
      <mesh position={[-0.44, 0.54, 0]}>
        <boxGeometry args={[0.26, 0.42, 0.85]} />
        <meshStandardMaterial
          color="#94a3b8"
          metalness={0.92}
          roughness={0.2}
          wireframe={wireframe}
        />
      </mesh>
      <mesh position={[0.44, 0.54, 0]}>
        <boxGeometry args={[0.26, 0.42, 0.85]} />
        <meshStandardMaterial
          color="#94a3b8"
          metalness={0.92}
          roughness={0.2}
          wireframe={wireframe}
        />
      </mesh>
      {/* Clamped Illustrative Workpiece Block */}
      <mesh position={[0, 0.56, 0]}>
        <boxGeometry args={[0.58, 0.36, 0.62]} />
        <meshStandardMaterial
          color="#2563eb"
          metalness={0.6}
          roughness={0.35}
          transparent
          opacity={0.78}
          wireframe={wireframe}
        />
      </mesh>
    </group>
  );
}

function SpinningPresetGroup({
  preset,
  wireframe,
  autoRotate,
  resetSignal,
}: {
  preset: ProceduralPreset;
  wireframe: boolean;
  autoRotate: boolean;
  resetSignal: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.rotation.set(0, 0, 0);
    }
  }, [resetSignal]);

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.45;
    }
  });

  return (
    <group ref={groupRef}>
      {preset === "bt40_hydraulic_chuck" && (
        <Bt40HydraulicChuckMesh wireframe={wireframe} />
      )}
      {preset === "bt40_shrink_fit" && (
        <Bt40ShrinkFitMesh wireframe={wireframe} />
      )}
      {preset === "zero_point_vise" && (
        <ZeroPointViseMesh wireframe={wireframe} />
      )}
    </group>
  );
}

function ToolStaticFallback({ title, sku }: { title: string; sku: string }) {
  return (
    <div className="bg-cad-grid flex h-[320px] flex-col items-center justify-center rounded-2xl border border-slate-800 bg-[#070b13] p-6 text-center">
      <svg
        viewBox="0 0 180 120"
        className="h-28 w-44"
        role="img"
        aria-label={`Static engineering schematic for ${title}`}
      >
        <polygon points="72,18 108,18 118,52 62,52" fill="#334155" stroke="#22d3ee" strokeWidth="1.5" />
        <rect x="52" y="52" width="76" height="12" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
        <rect x="74" y="64" width="32" height="32" rx="2" fill="#475569" stroke="#94a3b8" strokeWidth="1.2" />
        <rect x="85" y="96" width="10" height="18" rx="1" fill="#f59e0b" />
      </svg>
      <p className="mt-3 font-mono text-[11px] text-cyan-400">
        2D Schematic Fallback · SKU {sku}
      </p>
      <p className="mt-1 text-xs text-slate-400">
        WebGL 3D preview is unavailable on this browser context.
      </p>
    </div>
  );
}

export function ProductTool3DPreview({
  manifest,
  title,
  sku,
}: {
  manifest: AssetManifest;
  title: string;
  sku: string;
}) {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);

  useEffect(() => {
    setWebglReady(detectWebGL());
  }, []);

  const fallback = <ToolStaticFallback title={title} sku={sku} />;

  if (manifest.mode === "glb_asset" && manifest.glbUrl) {
    return (
      <GlbModelViewer
        glbUrl={manifest.glbUrl}
        title={title}
        fallback={fallback}
      />
    );
  }

  const preset = manifest.proceduralPreset ?? "bt40_hydraulic_chuck";

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#070b13]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/90 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
          <span className="font-mono text-[11px] font-semibold text-slate-200 uppercase">
            3D Tool Preview · {manifest.version}
          </span>
          {manifest.isIllustrativeModel && (
            <span className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300 uppercase">
              Illustrative
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500 cursor-pointer"
          >
            {autoRotate ? (
              <>
                <Pause className="h-3 w-3" /> Pause
              </>
            ) : (
              <>
                <Play className="h-3 w-3" /> Spin
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setWireframe((prev) => !prev)}
            aria-pressed={wireframe}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] cursor-pointer",
              wireframe
                ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
            )}
          >
            <Grid3X3 className="h-3 w-3" />
            Wireframe
          </button>
          <button
            type="button"
            onClick={() => setResetSignal((n) => n + 1)}
            aria-label="Reset 3D preview"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div className="relative h-[320px] w-full">
        {webglReady === null ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Initializing 3D Tool Viewer...
          </div>
        ) : !webglReady ? (
          fallback
        ) : (
          <PreviewErrorBoundary fallback={fallback}>
            <Canvas
              dpr={[1, 1.75]}
              camera={{ position: [1.85, 1.25, 2.35], fov: 40 }}
            >
              <color attach="background" args={["#070b13"]} />
              <ambientLight intensity={0.65} />
              <directionalLight position={[4, 5, 4]} intensity={2.0} color="#e2e8f0" />
              <directionalLight position={[-3, 2, -3]} intensity={0.9} color="#38bdf8" />
              <gridHelper args={[4, 16, "#1e3a5f", "#0f172a"]} position={[0, -1.35, 0]} />
              <SpinningPresetGroup
                preset={preset}
                wireframe={wireframe}
                autoRotate={autoRotate}
                resetSignal={resetSignal}
              />
              <OrbitControls enablePan={false} enableDamping dampingFactor={0.08} />
            </Canvas>
          </PreviewErrorBoundary>
        )}
      </div>
    </div>
  );
}
