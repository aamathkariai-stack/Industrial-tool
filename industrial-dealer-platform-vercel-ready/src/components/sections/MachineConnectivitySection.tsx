"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  FileSpreadsheet,
  GitCompare,
  Info,
  ShoppingCart,
  ShieldAlert,
} from "lucide-react";
import {
  DEMO_MACHINE_MODEL,
  formatInrCurrency,
} from "@/data/demo-catalog";
import { getCompatibleToolsForComponent } from "@/lib/compatibility";
import type { CatalogProduct } from "@/types/catalog";
import { IllustrativeCncScene } from "@/components/three/IllustrativeCncScene";
import { IndustrialBadge } from "@/components/ui/IndustrialBadge";
import { cn } from "@/lib/cn";

interface MachineConnectivitySectionProps {
  onAddToCart: (product: CatalogProduct) => void;
  onAddToRfq: (product: CatalogProduct, contextNote?: string) => void;
}

export function MachineConnectivitySection({
  onAddToCart,
  onAddToRfq,
}: MachineConnectivitySectionProps) {
  const [selectedComponentId, setSelectedComponentId] = useState<string>(
    DEMO_MACHINE_MODEL.components[0].componentId
  );
  const [compareProductIds, setCompareProductIds] = useState<string[]>([]);

  const selectedComponent = useMemo(
    () =>
      DEMO_MACHINE_MODEL.components.find(
        (c) => c.componentId === selectedComponentId
      ) ?? DEMO_MACHINE_MODEL.components[0],
    [selectedComponentId]
  );

  const compatibleTools = useMemo(
    () =>
      getCompatibleToolsForComponent(
        DEMO_MACHINE_MODEL.id,
        selectedComponent.componentId
      ),
    [selectedComponent.componentId]
  );

  const comparedItems = useMemo(
    () =>
      compatibleTools.filter((item) =>
        compareProductIds.includes(item.product.id)
      ),
    [compatibleTools, compareProductIds]
  );

  const toggleCompare = (productId: string) => {
    setCompareProductIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : prev.length >= 3
        ? [...prev.slice(1), productId]
        : [...prev, productId]
    );
  };

  return (
    <section
      id="connectivity"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-22"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <IndustrialBadge tone="cyan">
            Flagship Differentiator · Machine-to-Tool Connectivity
          </IndustrialBadge>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Select a 3D Machine Subsystem to Discover Verified Tooling
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-400">
            Click any numbered hotspot on the illustrative 5-axis CNC assembly to
            inspect its interface standard and view technically approved compatible
            tool holders, cutters, vises, and spares.
          </p>
        </div>
        <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
          Illustrative 3D model & demo compatibility records (Engineering approval workflow in Phase 4)
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: 3D CNC Viewer (7 cols) */}
        <div className="lg:col-span-7">
          <IllustrativeCncScene
            machine={DEMO_MACHINE_MODEL}
            selectedComponentId={selectedComponent.componentId}
            onSelectComponent={setSelectedComponentId}
          />
        </div>

        {/* Right: Component Inspector & Compatible Tools (5 cols) */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Selected Component Card */}
          <div className="surface-metallic rounded-2xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] font-semibold tracking-wider text-cyan-400 uppercase">
                  {selectedComponent.componentId} · {selectedComponent.subsystem}
                </p>
                <h3 className="mt-1 text-lg font-bold text-white">
                  {selectedComponent.label}
                </h3>
              </div>
              <span className="rounded border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                {selectedComponent.interfaceStandard}
              </span>
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
              {selectedComponent.summary}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {selectedComponent.keyParameters.map((param) => (
                <div
                  key={param.label}
                  className="rounded-lg border border-slate-800 bg-slate-950/75 px-2.5 py-2"
                >
                  <p className="text-[10px] text-slate-400">{param.label}</p>
                  <p className="mt-0.5 text-xs font-semibold text-white">
                    {param.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Approved Compatible Tools List */}
          <div className="surface-metallic flex-1 rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold tracking-wide text-white uppercase">
                Approved Compatible Tools ({compatibleTools.length})
              </h4>
              <span className="text-[11px] text-slate-400">
                Select up to 3 to compare
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {compatibleTools.map(({ record, product, meta }) => {
                const isCompared = compareProductIds.includes(product.id);
                return (
                  <div
                    key={record.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 transition hover:border-cyan-500/40"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-[10px] text-slate-400">
                          {product.sku} · {product.brandName}
                        </p>
                        <h5 className="mt-0.5 text-sm font-semibold text-white">
                          {product.name}
                        </h5>
                      </div>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[10px] font-semibold uppercase",
                          meta.badgeClass
                        )}
                      >
                        <span className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)} />
                        {meta.label}
                      </span>
                    </div>

                    {/* Compatibility Governance Metadata */}
                    <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-300">
                      {record.status === "confirmed_compatible" ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      ) : (
                        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      )}
                      <span>{record.technicalConditions}</span>
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-slate-500">
                      <span>Reviewer: {record.reviewer}</span>
                      <span>
                        {record.version} · {record.approvalDate}
                      </span>
                    </div>

                    {/* Price & Actions */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5">
                      <div>
                        {product.publicPriceInr !== null ? (
                          <span className="text-sm font-bold text-white">
                            {formatInrCurrency(product.publicPriceInr)}
                            <span className="ml-1 text-[10px] font-normal text-slate-400">
                              + GST
                            </span>
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-blue-300">
                            Assisted Quotation (RFQ)
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleCompare(product.id)}
                          aria-pressed={isCompared}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer",
                            isCompared
                              ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                              : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                          )}
                        >
                          <GitCompare className="h-3 w-3" />
                          {isCompared ? "Comparing" : "Compare"}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onAddToRfq(
                              product,
                              `Component: ${selectedComponent.componentId} (${DEMO_MACHINE_MODEL.code})`
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-500/40 bg-blue-600/15 px-2.5 py-1.5 text-[11px] font-semibold text-blue-200 transition hover:bg-blue-600/30 cursor-pointer"
                        >
                          <FileSpreadsheet className="h-3 w-3" />
                          RFQ
                        </button>

                        {product.pricingPolicy === "public_checkout" && (
                          <button
                            type="button"
                            onClick={() => onAddToCart(product)}
                            className="inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-2.5 py-1.5 text-[11px] font-semibold text-slate-950 transition hover:bg-cyan-400 cursor-pointer"
                          >
                            <ShoppingCart className="h-3 w-3" />
                            Cart
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Live Tool Comparison Matrix (appears when tools are selected) */}
      {comparedItems.length > 0 && (
        <div className="surface-metallic mt-6 rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GitCompare className="h-4 w-4 text-cyan-400" />
              <h4 className="text-sm font-bold text-white">
                Compatible Tool Comparison ({comparedItems.length})
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setCompareProductIds([])}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Clear comparison
            </button>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {comparedItems.map(({ product, record, meta }) => (
              <div
                key={product.id}
                className="rounded-xl border border-slate-800 bg-slate-950/80 p-4"
              >
                <p className="font-mono text-[10px] text-cyan-400">{product.sku}</p>
                <p className="mt-1 text-sm font-semibold text-white">{product.name}</p>
                <p className="mt-1 text-xs text-slate-400">{meta.label}</p>
                <dl className="mt-3 space-y-1.5 border-t border-slate-800 pt-3 text-xs">
                  {product.specifications.map((spec) => (
                    <div key={spec.label} className="flex justify-between gap-2">
                      <dt className="text-slate-400">{spec.label}</dt>
                      <dd className="text-right font-medium text-slate-200">{spec.value}</dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-2 border-t border-slate-800/70 pt-1.5">
                    <dt className="text-slate-400">Approval Ref</dt>
                    <dd className="font-mono text-[11px] text-cyan-300">
                      {record.evidenceReference}
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
        <Info className="h-3.5 w-3.5 text-slate-400" />
        {DEMO_MACHINE_MODEL.illustrativeNotice}
      </p>
    </section>
  );
}
