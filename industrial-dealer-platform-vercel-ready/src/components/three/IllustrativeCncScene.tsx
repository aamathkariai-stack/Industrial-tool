"use client";

import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Layers, RotateCcw, Sparkles } from "lucide-react";
import type { MachineComponentHotspot, MachineModel } from "@/types/catalog";
import { cn } from "@/lib/cn";

interface IllustrativeCncSceneProps {
  machine: MachineModel;
  selectedComponentId: string;
  onSelectComponent: (componentId: string) => void;
}

class CanvasErrorBoundary extends Component<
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

function detectWebGLSupport(): boolean {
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

interface CncAssemblyProps {
  machine: MachineModel;
  selectedComponentId: string;
  onSelectComponent: (componentId: string) => void;
  exploded: boolean;
  resetSignal: number;
}

function CncAssembly({
  machine,
  selectedComponentId,
  onSelectComponent,
  exploded,
  resetSignal,
}: CncAssemblyProps) {
  const rootGroup = useRef<THREE.Group>(null);
  const spindleGroup = useRef<THREE.Group>(null);
  const atcGroup = useRef<THREE.Group>(null);
  const tableGroup = useRef<THREE.Group>(null);
  const coolantGroup = useRef<THREE.Group>(null);
  const spindleShaft = useRef<THREE.Mesh>(null);

  const explodeProgress = useRef(0);

  useEffect(() => {
    if (rootGroup.current) {
      rootGroup.current.rotation.set(0, -0.35, 0);
    }
  }, [resetSignal]);

  useFrame((_, delta) => {
    const target = exploded ? 1 : 0;
    explodeProgress.current = THREE.MathUtils.lerp(
      explodeProgress.current,
      target,
      Math.min(1, delta * 5)
    );
    const t = explodeProgress.current;

    if (spindleGroup.current) {
      spindleGroup.current.position.y = THREE.MathUtils.lerp(0, 0.42, t);
    }
    if (atcGroup.current) {
      atcGroup.current.position.x = THREE.MathUtils.lerp(0, -0.45, t);
    }
    if (tableGroup.current) {
      tableGroup.current.position.z = THREE.MathUtils.lerp(0, 0.35, t);
    }
    if (coolantGroup.current) {
      coolantGroup.current.position.y = THREE.MathUtils.lerp(0, -0.22, t);
      coolantGroup.current.position.x = THREE.MathUtils.lerp(0, 0.25, t);
    }
    if (spindleShaft.current) {
      spindleShaft.current.rotation.y += delta * 2.8;
    }
  });

  const atcToolAngles = useMemo(
    () => Array.from({ length: 12 }, (_, idx) => (idx / 12) * Math.PI * 2),
    []
  );

  const isSelected = (id: string) => selectedComponentId === id;

  return (
    <group ref={rootGroup} rotation={[0, -0.35, 0]} position={[0, -0.75, 0]}>
      {/* Precision Floor Grid Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <ringGeometry args={[1.65, 1.72, 64]} />
        <meshBasicMaterial color="#06b6d4" transparent opacity={0.45} />
      </mesh>
      <gridHelper args={[6, 24, "#1e3a5f", "#0f172a"]} position={[0, -0.03, 0]} />

      {/* Machine Cast-Iron Base Bed */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.32, 1.9]} />
        <meshStandardMaterial color="#111827" metalness={0.75} roughness={0.35} />
      </mesh>
      {/* Brushed Steel Base Trim */}
      <mesh position={[0, 0.33, 0.94]}>
        <boxGeometry args={[2.46, 0.04, 0.04]} />
        <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.45} />
      </mesh>

      {/* Rear Vertical Bridge Column */}
      <mesh position={[0, 1.15, -0.62]} castShadow>
        <boxGeometry args={[1.65, 1.7, 0.56]} />
        <meshStandardMaterial color="#182234" metalness={0.72} roughness={0.32} />
      </mesh>

      {/* Z-Axis Linear Guide Rails */}
      {[-0.42, 0.42].map((x) => (
        <mesh key={x} position={[x, 1.28, -0.32]}>
          <boxGeometry args={[0.07, 1.35, 0.06]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.18} />
        </mesh>
      ))}

      {/* Gantry Headstock Saddle */}
      <mesh position={[0, 1.56, -0.04]} castShadow>
        <boxGeometry args={[0.98, 0.54, 0.72]} />
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
      </mesh>

      {/* HOTSPOT 1: Main High-Speed Spindle */}
      <group
        ref={spindleGroup}
        onClick={(e) => {
          e.stopPropagation();
          onSelectComponent("CMP-SPINDLE-BT40");
        }}
      >
        {/* Spindle Housing */}
        <mesh position={[0, 1.38, 0.24]} castShadow>
          <cylinderGeometry args={[0.21, 0.21, 0.52, 32]} />
          <meshStandardMaterial
            color={isSelected("CMP-SPINDLE-BT40") ? "#1d4ed8" : "#334155"}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
        {/* BT40 Taper Nose & Tool Holder */}
        <mesh ref={spindleShaft} position={[0, 1.02, 0.24]}>
          <cylinderGeometry args={[0.11, 0.045, 0.24, 24]} />
          <meshStandardMaterial
            color="#cbd5e1"
            metalness={0.95}
            roughness={0.14}
            emissive={isSelected("CMP-SPINDLE-BT40") ? "#22d3ee" : "#000000"}
            emissiveIntensity={0.35}
          />
        </mesh>
        {/* Carbide End Mill Cutter Tip */}
        <mesh position={[0, 0.82, 0.24]}>
          <cylinderGeometry args={[0.028, 0.028, 0.18, 16]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.88} roughness={0.22} />
        </mesh>
      </group>

      {/* HOTSPOT 2: 30-Station ATC Magazine */}
      <group
        ref={atcGroup}
        onClick={(e) => {
          e.stopPropagation();
          onSelectComponent("CMP-ATC-MAGAZINE");
        }}
      >
        <mesh position={[-1.15, 1.42, -0.05]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.42, 0.42, 0.22, 32]} />
          <meshStandardMaterial
            color={isSelected("CMP-ATC-MAGAZINE") ? "#1d4ed8" : "#1e293b"}
            metalness={0.78}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[-1.02, 1.42, -0.05]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.38, 0.02, 12, 32]} />
          <meshStandardMaterial
            color="#06b6d4"
            emissive="#06b6d4"
            emissiveIntensity={isSelected("CMP-ATC-MAGAZINE") ? 0.9 : 0.35}
          />
        </mesh>
        {atcToolAngles.map((angle, i) => (
          <mesh
            key={i}
            position={[
              -1.15,
              1.42 + Math.cos(angle) * 0.32,
              -0.05 + Math.sin(angle) * 0.32,
            ]}
            rotation={[angle, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.028, 0.015, 0.14, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* HOTSPOT 3: 5-Axis Rotary Trunnion Table */}
      <group
        ref={tableGroup}
        onClick={(e) => {
          e.stopPropagation();
          onSelectComponent("CMP-ROTARY-TRUNNION");
        }}
      >
        {/* Trunnion Cradle Arms */}
        {[-0.58, 0.58].map((x) => (
          <mesh key={x} position={[x, 0.46, 0.15]} castShadow>
            <boxGeometry args={[0.14, 0.36, 0.46]} />
            <meshStandardMaterial color="#273549" metalness={0.76} roughness={0.32} />
          </mesh>
        ))}
        {/* Rotary Platter */}
        <mesh position={[0, 0.42, 0.15]}>
          <cylinderGeometry args={[0.46, 0.48, 0.12, 36]} />
          <meshStandardMaterial
            color={isSelected("CMP-ROTARY-TRUNNION") ? "#1d4ed8" : "#475569"}
            metalness={0.88}
            roughness={0.22}
          />
        </mesh>
        {/* Zero-Point Workholding Vise Block */}
        <mesh position={[0, 0.54, 0.15]}>
          <boxGeometry args={[0.34, 0.12, 0.24]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.26} />
        </mesh>
      </group>

      {/* HOTSPOT 4: High-Pressure Coolant Manifold */}
      <group
        ref={coolantGroup}
        onClick={(e) => {
          e.stopPropagation();
          onSelectComponent("CMP-COOLANT-RING");
        }}
      >
        <mesh position={[0, 1.12, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.23, 0.022, 12, 32]} />
          <meshStandardMaterial
            color={isSelected("CMP-COOLANT-RING") ? "#22d3ee" : "#0ea5e9"}
            emissive="#06b6d4"
            emissiveIntensity={isSelected("CMP-COOLANT-RING") ? 0.9 : 0.35}
            metalness={0.7}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* Interactive 3D Hotspots */}
      {machine.components.map((component, index) => {
        const active = component.componentId === selectedComponentId;
        return (
          <group key={component.componentId} position={component.position3D}>
            <Html center distanceFactor={6} zIndexRange={[10, 0]}>
              <button
                type="button"
                onClick={() => onSelectComponent(component.componentId)}
                aria-label={`Select 3D component ${component.label}`}
                className={cn(
                  "group flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap shadow-lg transition-all cursor-pointer",
                  active
                    ? "border-cyan-300 bg-cyan-500 text-slate-950 scale-105 shadow-cyan-500/40"
                    : "border-cyan-400/50 bg-slate-950/85 text-cyan-200 hover:border-cyan-300 hover:bg-slate-900"
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold",
                    active
                      ? "bg-slate-950 text-cyan-300"
                      : "bg-cyan-500/20 text-cyan-300"
                  )}
                >
                  {index + 1}
                </span>
                <span>{component.label}</span>
              </button>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

function StaticCncSchematicFallback({
  components,
  selectedComponentId,
  onSelectComponent,
}: {
  components: MachineComponentHotspot[];
  selectedComponentId: string;
  onSelectComponent: (componentId: string) => void;
}) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#080d17] p-6">
      <div className="bg-cad-grid absolute inset-0 opacity-70" />
      <div className="relative z-10 w-full max-w-md rounded-xl border border-cyan-500/30 bg-slate-950/90 p-5 text-center shadow-2xl">
        <p className="text-[11px] font-semibold tracking-widest text-cyan-400 uppercase">
          2D Engineering Schematic Fallback
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Interactive WebGL 3D view is unavailable on this device. Select a machine subsystem below to inspect compatible tooling.
        </p>
        <svg
          viewBox="0 0 320 200"
          className="mx-auto mt-4 h-44 w-full"
          role="img"
          aria-label="Illustrative 5-Axis CNC Machining Center Schematic"
        >
          <rect x="35" y="150" width="250" height="24" rx="4" fill="#1e293b" stroke="#38bdf8" strokeOpacity="0.4" />
          <rect x="115" y="34" width="90" height="116" rx="4" fill="#0f172a" stroke="#64748b" strokeOpacity="0.5" />
          <rect x="142" y="54" width="36" height="58" rx="3" fill="#334155" stroke="#22d3ee" />
          <polygon points="152,112 168,112 163,128 157,128" fill="#cbd5e1" />
          <rect x="44" y="52" width="46" height="46" rx="23" fill="#1e293b" stroke="#06b6d4" />
          <rect x="122" y="132" width="76" height="16" rx="3" fill="#475569" stroke="#38bdf8" />
        </svg>
        <div className="mt-3 grid grid-cols-2 gap-2 text-left">
          {components.map((comp, idx) => (
            <button
              key={comp.componentId}
              type="button"
              onClick={() => onSelectComponent(comp.componentId)}
              className={cn(
                "rounded-lg border px-2.5 py-2 text-xs transition",
                selectedComponentId === comp.componentId
                  ? "border-cyan-400 bg-cyan-500/15 text-cyan-200"
                  : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"
              )}
            >
              <span className="font-mono text-[10px] text-cyan-400">0{idx + 1} · </span>
              {comp.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function IllustrativeCncScene({
  machine,
  selectedComponentId,
  onSelectComponent,
}: IllustrativeCncSceneProps) {
  const [webglSupported, setWebglSupported] = useState<boolean | null>(null);
  const [exploded, setExploded] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  useEffect(() => {
    setWebglSupported(detectWebGLSupport());
  }, []);

  const fallback = (
    <StaticCncSchematicFallback
      components={machine.components}
      selectedComponentId={selectedComponentId}
      onSelectComponent={onSelectComponent}
    />
  );

  return (
    <div className="relative flex h-[470px] w-full flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#070b13] sm:h-[540px]">
      {/* Top 3D Viewport Telemetry Bar */}
      <div className="z-20 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/85 px-4 py-2.5 backdrop-blur">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
          <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
            {machine.code} · Interactive 3D Viewer
          </span>
          <span className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-amber-300 uppercase">
            Illustrative Assembly
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setExploded((prev) => !prev)}
            aria-pressed={exploded}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer",
              exploded
                ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            {exploded ? "Assemble View" : "Exploded View"}
          </button>
          <button
            type="button"
            onClick={() => {
              setExploded(false);
              setResetSignal((n) => n + 1);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-slate-500 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* 3D Canvas Area */}
      <div className="relative flex-1">
        {webglSupported === null ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Initializing 3D Viewport...
          </div>
        ) : !webglSupported ? (
          fallback
        ) : (
          <CanvasErrorBoundary fallback={fallback}>
            <Canvas
              shadows
              dpr={[1, 1.75]}
              camera={{ position: [2.75, 1.85, 3.1], fov: 40 }}
              gl={{ antialias: true, powerPreference: "high-performance" }}
            >
              <color attach="background" args={["#070b13"]} />
              <fog attach="fog" args={["#070b13", 6, 13]} />
              <ambientLight intensity={0.6} />
              <directionalLight position={[4, 6, 4]} intensity={1.9} color="#e2e8f0" castShadow />
              <directionalLight position={[-4, 3, -3]} intensity={0.9} color="#38bdf8" />
              <pointLight position={[0, 2.2, 2.2]} intensity={0.9} color="#2563eb" />

              <CncAssembly
                machine={machine}
                selectedComponentId={selectedComponentId}
                onSelectComponent={onSelectComponent}
                exploded={exploded}
                resetSignal={resetSignal}
              />

              <OrbitControls
                enablePan={false}
                minDistance={2.2}
                maxDistance={5.4}
                minPolarAngle={0.35}
                maxPolarAngle={Math.PI / 2 - 0.06}
                enableDamping
                dampingFactor={0.08}
              />
            </Canvas>
          </CanvasErrorBoundary>
        )}

        {/* Bottom Interactive Hint */}
        <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/80 px-2.5 py-1 text-[11px] text-slate-400 backdrop-blur">
          <Sparkles className="h-3 w-3 text-cyan-400" />
          Drag to orbit · Scroll to zoom · Click numbered hotspots
        </div>
      </div>

      {/* Accessible Quick-Select Component Strip (Desktop + Mobile) */}
      <div className="z-20 grid grid-cols-2 gap-1.5 border-t border-slate-800/90 bg-slate-950/90 p-2.5 sm:grid-cols-4">
        {machine.components.map((comp, idx) => {
          const active = comp.componentId === selectedComponentId;
          return (
            <button
              key={comp.componentId}
              type="button"
              onClick={() => onSelectComponent(comp.componentId)}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition cursor-pointer",
                active
                  ? "border-cyan-400/70 bg-cyan-500/15 text-white"
                  : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:text-white"
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold",
                  active
                    ? "bg-cyan-400 text-slate-950"
                    : "bg-slate-800 text-cyan-300"
                )}
              >
                {idx + 1}
              </span>
              <span className="truncate font-medium">{comp.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
