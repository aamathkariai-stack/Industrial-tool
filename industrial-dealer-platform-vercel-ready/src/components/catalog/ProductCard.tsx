"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Box,
  Check,
  FileSpreadsheet,
  GitCompare,
  ShoppingCart,
} from "lucide-react";
import { formatInrCurrency } from "@/data/demo-catalog";
import type { CatalogProduct } from "@/types/catalog";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { cn } from "@/lib/cn";

export function ProductCard({ product }: { product: CatalogProduct }) {
  const { addToCart, addToRfq, toggleCompare, compareIds } = useWorkspace();
  const [addedFeedback, setAddedFeedback] = useState(false);

  const isCompared = compareIds.includes(product.id);

  const triggerAdded = () => {
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1200);
  };

  return (
    <article className="surface-metallic surface-metallic-hover flex flex-col justify-between rounded-2xl p-5">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              href={`/brands/${product.brandSlug}`}
              className="font-mono text-[11px] font-semibold text-cyan-400 hover:text-cyan-300"
            >
              {product.brandName}
            </Link>
            <p className="mt-0.5 font-mono text-[10px] text-slate-400">
              SKU: {product.sku} · MPN: {product.mpn}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            {product.has3dModel && (
              <span className="inline-flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                <Box className="h-3 w-3" />
                3D
              </span>
            )}
            <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[9px] text-slate-400">
              DEMO SKU
            </span>
          </div>
        </div>

        <h3 className="mt-3 text-base font-bold text-white">
          <Link
            href={`/products/${product.slug}`}
            className="transition hover:text-cyan-300"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
          {product.shortDescription}
        </p>

        <dl className="mt-4 space-y-1.5 rounded-xl border border-slate-800/90 bg-slate-950/75 p-3 text-xs">
          {product.specifications.slice(0, 3).map((spec) => (
            <div key={spec.label} className="flex justify-between gap-2">
              <dt className="text-slate-400">{spec.label}</dt>
              <dd className="text-right font-medium text-slate-200">
                {spec.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-5 border-t border-slate-800/80 pt-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            {product.publicPriceInr !== null ? (
              <div>
                <span className="text-lg font-bold text-white">
                  {formatInrCurrency(product.publicPriceInr)}
                </span>
                <span className="ml-1 text-[11px] text-slate-400">
                  excl. GST
                </span>
              </div>
            ) : (
              <span className="text-xs font-semibold tracking-wide text-blue-300 uppercase">
                Assisted RFQ
              </span>
            )}
            <p className="mt-0.5 text-[11px] text-emerald-400">
              {product.availabilityLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            aria-pressed={isCompared}
            title="Compare product specifications"
            className={cn(
              "inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition cursor-pointer",
              isCompared
                ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
            )}
          >
            <GitCompare className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only">
              {isCompared ? "Added" : "Compare"}
            </span>
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              addToRfq(product);
              triggerAdded();
            }}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-blue-500/40 bg-blue-600/15 px-3 py-2 text-xs font-semibold text-blue-200 transition hover:bg-blue-600/25 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            RFQ
          </button>

          {product.pricingPolicy === "public_checkout" ? (
            <button
              type="button"
              onClick={() => {
                addToCart(product);
                triggerAdded();
              }}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 cursor-pointer"
            >
              {addedFeedback ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Added
                </>
              ) : (
                <>
                  <ShoppingCart className="h-3.5 w-3.5" />
                  Cart
                </>
              )}
            </button>
          ) : (
            <Link
              href={`/products/${product.slug}`}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-400 hover:text-cyan-200"
            >
              Details
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
