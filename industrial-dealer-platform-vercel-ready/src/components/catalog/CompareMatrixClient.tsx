"use client";

import React from "react";
import Link from "next/link";
import { FileSpreadsheet, GitCompare, ShoppingCart, Trash2 } from "lucide-react";
import { formatInrCurrency } from "@/data/demo-catalog";
import { getProductsByIds } from "@/lib/catalog-service";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";

export function CompareMatrixClient() {
  const { compareIds, toggleCompare, clearCompare, addToCart, addToRfq } =
    useWorkspace();
  const products = getProductsByIds(compareIds);

  if (products.length === 0) {
    return (
      <div className="surface-metallic rounded-2xl p-12 text-center">
        <GitCompare className="mx-auto h-10 w-10 text-cyan-400" />
        <h2 className="mt-3 text-xl font-bold text-white">
          No Products Selected for Comparison
        </h2>
        <p className="mx-auto mt-2 max-w-md text-xs text-slate-400">
          Select up to 4 cutting tools, holders, or machines from the catalogue
          to inspect specifications, pricing policies, and availability side by side.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
        >
          Browse Industrial Catalogue
        </Link>
      </div>
    );
  }

  const allSpecLabels = Array.from(
    new Set(products.flatMap((p) => p.specifications.map((s) => s.label)))
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-slate-400">
          Comparing {products.length} of max 4 products
        </p>
        <button
          type="button"
          onClick={clearCompare}
          className="text-xs text-slate-400 hover:text-rose-300 cursor-pointer"
        >
          Clear Comparison List
        </button>
      </div>

      <div className="surface-metallic overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[680px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/90">
              <th className="w-48 p-4 font-semibold tracking-wider text-slate-400 uppercase">
                Specification
              </th>
              {products.map((product) => (
                <th key={product.id} className="p-4 align-top">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] text-cyan-400">
                        {product.brandName} · {product.sku}
                      </p>
                      <Link
                        href={`/products/${product.slug}`}
                        className="mt-1 block text-sm font-bold text-white hover:text-cyan-300"
                      >
                        {product.name}
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCompare(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            <tr>
              <td className="p-4 font-medium text-slate-400">Public Price</td>
              {products.map((p) => (
                <td key={p.id} className="p-4 font-bold text-white">
                  {p.publicPriceInr !== null
                    ? `${formatInrCurrency(p.publicPriceInr)} + GST`
                    : "Assisted RFQ"}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-medium text-slate-400">Availability</td>
              {products.map((p) => (
                <td key={p.id} className="p-4 text-emerald-400">
                  {p.availabilityLabel}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-medium text-slate-400">HSN / GST</td>
              {products.map((p) => (
                <td key={p.id} className="p-4 font-mono text-slate-300">
                  {p.hsnCode ?? "TBD"} · {p.gstRatePercent ?? 18}%
                </td>
              ))}
            </tr>
            {allSpecLabels.map((label) => (
              <tr key={label}>
                <td className="p-4 font-medium text-slate-400">{label}</td>
                {products.map((p) => {
                  const found = p.specifications.find((s) => s.label === label);
                  return (
                    <td key={p.id} className="p-4 text-slate-200">
                      {found ? found.value : "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr className="bg-slate-950/60">
              <td className="p-4 font-medium text-slate-400">Actions</td>
              {products.map((p) => (
                <td key={p.id} className="p-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => addToRfq(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-500/40 bg-blue-600/15 px-2.5 py-1.5 text-[11px] font-semibold text-blue-200 hover:bg-blue-600/30 cursor-pointer"
                    >
                      <FileSpreadsheet className="h-3 w-3" />
                      RFQ
                    </button>
                    {p.pricingPolicy === "public_checkout" && (
                      <button
                        type="button"
                        onClick={() => addToCart(p)}
                        className="inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-2.5 py-1.5 text-[11px] font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
                      >
                        <ShoppingCart className="h-3 w-3" />
                        Cart
                      </button>
                    )}
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
