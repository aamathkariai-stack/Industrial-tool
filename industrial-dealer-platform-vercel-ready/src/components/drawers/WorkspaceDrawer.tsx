"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FileSpreadsheet,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { formatInrCurrency } from "@/data/demo-catalog";
import type { CatalogProduct } from "@/types/catalog";
import { cn } from "@/lib/cn";

export interface CartEntry {
  product: CatalogProduct;
  quantity: number;
}

export interface RfqEntry {
  product: CatalogProduct;
  quantity: number;
  note?: string;
}

interface WorkspaceDrawerProps {
  open: boolean;
  activeTab: "cart" | "rfq";
  onTabChange: (tab: "cart" | "rfq") => void;
  onClose: () => void;
  cartItems: CartEntry[];
  rfqItems: RfqEntry[];
  onUpdateCartQty: (productId: string, delta: number) => void;
  onRemoveCartItem: (productId: string) => void;
  onUpdateRfqQty: (productId: string, delta: number) => void;
  onRemoveRfqItem: (productId: string) => void;
  onClearRfq: () => void;
}

export function WorkspaceDrawer({
  open,
  activeTab,
  onTabChange,
  onClose,
  cartItems,
  rfqItems,
  onUpdateCartQty,
  onRemoveCartItem,
  onUpdateRfqQty,
  onRemoveRfqItem,
  onClearRfq,
}: WorkspaceDrawerProps) {
  const [rfqSubmittedId, setRfqSubmittedId] = useState<string | null>(null);

  if (!open) return null;

  const subtotalInr = cartItems.reduce(
    (sum, item) => sum + (item.product.publicPriceInr ?? 0) * item.quantity,
    0
  );
  const estimatedGstInr = Math.round(subtotalInr * 0.18);
  const totalInr = subtotalInr + estimatedGstInr;

  const handleSubmitRfq = () => {
    const id = `RFQ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setRfqSubmittedId(id);
    onClearRfq();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Procurement Cart and RFQ Basket"
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-[#080d17] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setRfqSubmittedId(null);
                onTabChange("cart");
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer",
                activeTab === "cart"
                  ? "bg-cyan-500 text-slate-950"
                  : "bg-slate-900 text-slate-300 hover:text-white"
              )}
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Cart ({cartItems.reduce((a, b) => a + b.quantity, 0)})
            </button>
            <button
              type="button"
              onClick={() => onTabChange("rfq")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer",
                activeTab === "rfq"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-900 text-slate-300 hover:text-white"
              )}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              RFQ Basket ({rfqItems.length})
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === "cart" ? (
            cartItems.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Your procurement cart is empty. Add eligible cutting tools or holders
                from the 3D Explorer or Catalogue.
              </div>
            ) : (
              <div className="space-y-3">
                {cartItems.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-[10px] text-cyan-400">
                          {product.sku}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-white">
                          {product.name}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveCartItem(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="text-slate-500 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(product.id, -1)}
                          aria-label="Decrease quantity"
                          className="rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:text-white cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono text-xs text-white">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(product.id, 1)}
                          aria-label="Increase quantity"
                          className="rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:text-white cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-xs font-bold text-white">
                        {formatInrCurrency(
                          (product.publicPriceInr ?? 0) * quantity
                        )}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : rfqSubmittedId ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
              <h3 className="mt-3 text-base font-bold text-white">
                RFQ Draft Created (Phase 1 Preview)
              </h3>
              <p className="mt-1 font-mono text-xs text-cyan-300">
                {rfqSubmittedId}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                Full RFQ state workflow, PDF quotation generation, and sales
                engineer assignment are scheduled in Phase 5.
              </p>
            </div>
          ) : rfqItems.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Your RFQ Basket is empty. Add CNC machines, workholding vises, or
              tooling assemblies for formal quotation.
            </div>
          ) : (
            <div className="space-y-3">
              {rfqItems.map(({ product, quantity, note }) => (
                <div
                  key={product.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] text-blue-400">
                        {product.sku} · {product.brandName}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-white">
                        {product.name}
                      </p>
                      {note && (
                        <p className="mt-1 text-[11px] text-cyan-300">{note}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveRfqItem(product.id)}
                      aria-label={`Remove ${product.name} from RFQ`}
                      className="text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">Requested Qty</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateRfqQty(product.id, -1)}
                        className="rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:text-white cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="font-mono text-xs text-white">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateRfqQty(product.id, 1)}
                        className="rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:text-white cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {activeTab === "cart" && cartItems.length > 0 && (
          <div className="border-t border-slate-800 bg-slate-950 p-5 text-xs">
            <div className="space-y-1.5 text-slate-300">
              <div className="flex justify-between">
                <span>Subtotal (Public Demo Price)</span>
                <span>{formatInrCurrency(subtotalInr)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Estimated GST (18% Illustrative)</span>
                <span>{formatInrCurrency(estimatedGstInr)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2 text-sm font-bold text-white">
                <span>Total (Server-Validated in Phase 6)</span>
                <span>{formatInrCurrency(totalInr)}</span>
              </div>
            </div>
            <Link
              href="/checkout"
              onClick={onClose}
              className="mt-3 block w-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 text-center text-xs font-semibold text-white transition hover:brightness-110"
            >
              Open Server-Validated Checkout Preview
            </Link>
            <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-[10px] text-amber-200">
              Live payments remain disabled until explicit approval.
            </p>
          </div>
        )}

        {activeTab === "rfq" && rfqItems.length > 0 && (
          <div className="border-t border-slate-800 bg-slate-950 p-5">
            <button
              type="button"
              onClick={handleSubmitRfq}
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 py-3 text-xs font-semibold text-white transition hover:brightness-110 cursor-pointer"
            >
              Generate Phase 1 RFQ Preview
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
