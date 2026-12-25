"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, FileSpreadsheet, GitCompare, ShoppingCart } from "lucide-react";
import type { CatalogProduct } from "@/types/catalog";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { cn } from "@/lib/cn";

export function ProductDetailActions({ product }: { product: CatalogProduct }) {
  const { addToCart, addToRfq, toggleCompare, compareIds, openDrawer } =
    useWorkspace();
  const [feedback, setFeedback] = useState<"cart" | "rfq" | null>(null);
  const isCompared = compareIds.includes(product.id);

  const handleCart = () => {
    addToCart(product);
    setFeedback("cart");
    setTimeout(() => setFeedback(null), 1500);
  };

  const handleRfq = () => {
    addToRfq(product, `PDP Enquiry · SKU ${product.sku}`);
    setFeedback("rfq");
    setTimeout(() => setFeedback(null), 1500);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2.5">
        {product.pricingPolicy === "public_checkout" && (
          <button
            type="button"
            onClick={handleCart}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 cursor-pointer"
          >
            {feedback === "cart" ? (
              <>
                <Check className="h-4 w-4" />
                Added to Cart
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={handleRfq}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-blue-500/45 bg-blue-600/20 px-5 py-3 text-sm font-semibold text-blue-100 transition hover:bg-blue-600/30 cursor-pointer"
        >
          {feedback === "rfq" ? (
            <>
              <Check className="h-4 w-4" />
              Added to RFQ
            </>
          ) : (
            <>
              <FileSpreadsheet className="h-4 w-4" />
              Add to RFQ Basket
            </>
          )}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => toggleCompare(product.id)}
          aria-pressed={isCompared}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition cursor-pointer",
            isCompared
              ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
              : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
          )}
        >
          <GitCompare className="h-3.5 w-3.5" />
          {isCompared ? "Selected for Comparison" : "Add to Compare"}
        </button>

        {isCompared && (
          <Link
            href="/compare"
            className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
          >
            Open Comparison Matrix →
          </Link>
        )}

        <button
          type="button"
          onClick={() => openDrawer(product.pricingPolicy === "public_checkout" ? "cart" : "rfq")}
          className="ml-auto text-xs text-slate-400 hover:text-white cursor-pointer"
        >
          Open Procurement Drawer
        </button>
      </div>
    </div>
  );
}
