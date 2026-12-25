"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Lock, ShieldAlert, ShoppingCart } from "lucide-react";
import { formatInrCurrency } from "@/data/demo-catalog";
import { DEMO_COMPANIES } from "@/lib/rfq-workflow";
import type { CheckoutPreviewSnapshot } from "@/lib/pricing-engine";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";

const STATE_OPTIONS = [
  { code: "27", label: "27 — Maharashtra (Intra-State: CGST+SGST)" },
  { code: "29", label: "29 — Karnataka (Inter-State: IGST)" },
  { code: "33", label: "33 — Tamil Nadu (Inter-State: IGST)" },
  { code: "24", label: "24 — Gujarat (Inter-State: IGST)" },
  { code: "07", label: "07 — Delhi NCR (Inter-State: IGST)" },
];

export function CheckoutClient() {
  const { cartItems } = useWorkspace();
  const [companyId, setCompanyId] = useState<string>("public");
  const [shippingStateCode, setShippingStateCode] = useState("27");
  const [gstin, setGstin] = useState("");
  const [snapshot, setSnapshot] = useState<CheckoutPreviewSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (cartItems.length === 0) {
      setSnapshot(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch("/api/checkout/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        companyId: companyId === "public" ? undefined : companyId,
        shippingStateCode,
        gstin: gstin.trim() || undefined,
        items: cartItems.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
        })),
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to compute totals.");
        return data as CheckoutPreviewSnapshot;
      })
      .then((data) => {
        if (!cancelled) setSnapshot(data);
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setSnapshot(null);
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [cartItems, companyId, shippingStateCode, gstin]);

  if (cartItems.length === 0) {
    return (
      <div className="surface-metallic rounded-2xl p-12 text-center">
        <ShoppingCart className="mx-auto h-10 w-10 text-cyan-400" />
        <h2 className="mt-3 text-xl font-bold text-white">
          Your Cart Is Empty
        </h2>
        <p className="mt-2 text-xs text-slate-400">
          Add eligible direct-purchase cutting tools, inserts, or tool holders
          to preview server-resolved contract pricing and GST calculations.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
        >
          Browse Catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Billing, Tenant Pricing Context & GST */}
      <div className="space-y-5 lg:col-span-7">
        <div className="surface-metallic rounded-2xl p-6">
          <h2 className="text-base font-bold text-white">
            1. Pricing Tier & GST Billing Context
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            All unit prices are resolved strictly on the server using precedence:{" "}
            <span className="font-mono text-cyan-300">
              Contract → Customer Group → Approved Promotion → Public
            </span>
            .
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Customer Pricing Context (Demo)
              </label>
              <select
                value={companyId}
                onChange={(e) => {
                  setCompanyId(e.target.value);
                  const found = DEMO_COMPANIES.find((c) => c.id === e.target.value);
                  setGstin(found?.gstin ?? "");
                }}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="public" className="bg-slate-950">
                  Public Guest / Standard List
                </option>
                {DEMO_COMPANIES.map((c) => (
                  <option key={c.id} value={c.id} className="bg-slate-950">
                    {c.name} ({c.customerGroup})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Delivery State (Place of Supply)
              </label>
              <select
                value={shippingStateCode}
                onChange={(e) => setShippingStateCode(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
              >
                {STATE_OPTIONS.map((st) => (
                  <option key={st.code} value={st.code} className="bg-slate-950">
                    {st.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300">
                Customer GSTIN (Optional for preview)
              </label>
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                placeholder="27AABCB1234F1Z5"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="surface-metallic rounded-2xl p-6">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-amber-400" />
            <h2 className="text-base font-bold text-white">
              2. Hosted Tokenized Payment Gateway
            </h2>
          </div>
          <div className="mt-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-200">
            <p className="flex items-center gap-2 font-semibold">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              Live Payments Disabled (Approval Required)
            </p>
            <p className="mt-1.5 text-amber-100/80">
              No card numbers, CVV, or payment credentials are ever accepted or
              stored on this platform. Production Razorpay/Stripe hosted checkout
              remains gated behind explicit owner approval (`ENABLE_LIVE_PAYMENTS=false`).
            </p>
          </div>
        </div>
      </div>

      {/* Right: Server-Validated Summary */}
      <div className="lg:col-span-5">
        <div className="surface-metallic sticky top-28 rounded-2xl p-6">
          <h2 className="text-base font-bold text-white">
            Server-Resolved Order Summary
          </h2>

          {error && (
            <p className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </p>
          )}

          {loading && (
            <p className="mt-4 text-xs text-slate-400">
              Resolving authoritative pricing on server...
            </p>
          )}

          {snapshot && (
            <div className="mt-4 space-y-4">
              <div className="space-y-2.5">
                {snapshot.lines.map((line) => (
                  <div
                    key={line.productId}
                    className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs"
                  >
                    <div className="flex justify-between gap-2">
                      <span className="font-semibold text-white">
                        {line.name} × {line.quantity}
                      </span>
                      <span className="font-mono font-bold text-white">
                        {formatInrCurrency(line.lineSubtotalInr)}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
                      <span>{line.sku}</span>
                      <span className="text-cyan-300">
                        {line.priceSource.toUpperCase()} ({line.priceListCode})
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <dl className="space-y-2 border-t border-slate-800 pt-4 text-xs">
                <div className="flex justify-between text-slate-300">
                  <dt>Subtotal</dt>
                  <dd className="font-mono">{formatInrCurrency(snapshot.subtotalInr)}</dd>
                </div>
                {snapshot.taxMode === "CGST_SGST" ? (
                  <>
                    <div className="flex justify-between text-slate-400">
                      <dt>CGST (9%)</dt>
                      <dd className="font-mono">{formatInrCurrency(snapshot.cgstInr)}</dd>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <dt>SGST (9%)</dt>
                      <dd className="font-mono">{formatInrCurrency(snapshot.sgstInr)}</dd>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-slate-400">
                    <dt>IGST (18%)</dt>
                    <dd className="font-mono">{formatInrCurrency(snapshot.igstInr)}</dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-800 pt-2.5 text-base font-bold text-white">
                  <dt>Grand Total (INR)</dt>
                  <dd className="font-mono">{formatInrCurrency(snapshot.grandTotalInr)}</dd>
                </div>
              </dl>

              <button
                type="button"
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-slate-700 bg-slate-900 py-3 text-xs font-semibold text-slate-400"
              >
                Place Order (Disabled Until Live Payment Approval)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
