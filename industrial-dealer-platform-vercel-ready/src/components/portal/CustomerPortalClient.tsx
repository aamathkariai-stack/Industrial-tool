"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Plus,
  Receipt,
  ShieldCheck,
  Users,
} from "lucide-react";
import { DEMO_PRODUCTS, formatInrCurrency } from "@/data/demo-catalog";
import {
  ALLOWED_RFQ_TRANSITIONS,
  DEMO_COMPANIES,
  GSTIN_REGEX,
  RFQ_STATUS_LABELS,
  type CustomerRole,
  type RfqStatus,
  createRfqForCompany,
  listOrdersForCompany,
  listRfqsForCompany,
  transitionRfqStatus,
} from "@/lib/rfq-workflow";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { cn } from "@/lib/cn";

type PortalTab = "overview" | "rfqs" | "orders" | "saved";

const PIPELINE_STEPS: RfqStatus[] = [
  "draft",
  "submitted",
  "assigned",
  "technical_review",
  "quotation_sent",
  "accepted",
  "order_converted",
];

export function CustomerPortalClient() {
  const { addToCart, addToRfq } = useWorkspace();
  const [companyId, setCompanyId] = useState(DEMO_COMPANIES[0].id);
  const [actorRole, setActorRole] = useState<CustomerRole | "DEALER_SALES">(
    "BUYER_ADMIN"
  );
  const [activeTab, setActiveTab] = useState<PortalTab>("rfqs");
  const [tick, setTick] = useState(0);

  // Create RFQ form
  const [productId, setProductId] = useState("prod-vmc-5x");
  const [quantity, setQuantity] = useState(1);
  const [requirements, setRequirements] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const company = useMemo(
    () =>
      DEMO_COMPANIES.find((c) => c.id === companyId) ?? DEMO_COMPANIES[0],
    [companyId]
  );

  const rfqs = useMemo(() => {
    void tick;
    return listRfqsForCompany(company.id);
  }, [company.id, tick]);

  const orders = useMemo(() => {
    void tick;
    return listOrdersForCompany(company.id);
  }, [company.id, tick]);

  const handleCreateRfq = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createRfqForCompany({
      companyId: company.id,
      requesterName: company.users[0]?.name ?? "Authorized Buyer",
      productId,
      quantity,
      requirements,
      attachmentName: attachmentName.trim() || undefined,
    });

    if (!res.ok) {
      setFeedback({ tone: "error", text: res.error });
      return;
    }

    setRequirements("");
    setAttachmentName("");
    setFeedback({
      tone: "success",
      text: `Created draft ${res.rfq.rfqNumber} under ${company.name}.`,
    });
    setTick((n) => n + 1);
  };

  const handleTransition = (rfqId: string, nextStatus: RfqStatus) => {
    const res = transitionRfqStatus({
      rfqId,
      companyId: company.id,
      actorRole,
      nextStatus,
      assigneeName:
        nextStatus === "assigned" ? "R. Deshmukh (Sales Eng.)" : undefined,
      note:
        nextStatus === "quotation_sent"
          ? "Issued formal revised GST quotation (Demo)."
          : undefined,
    });

    if (!res.ok) {
      setFeedback({ tone: "error", text: res.error });
      return;
    }

    setFeedback({
      tone: "success",
      text: res.order
        ? `Converted to Order ${res.order.orderNumber} (Invoice ${res.order.invoiceNumber}).`
        : `${res.rfq.rfqNumber} transitioned to ${RFQ_STATUS_LABELS[res.rfq.status]}.`,
    });
    setTick((n) => n + 1);
  };

  const gstinValid = GSTIN_REGEX.test(company.gstin);

  return (
    <div className="space-y-6">
      {/* Demo Tenant Switcher & Role Bar */}
      <div className="surface-metallic flex flex-col gap-4 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/35 bg-cyan-500/10 text-cyan-300">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="font-mono text-[10px] tracking-wider text-cyan-400 uppercase">
              Active Tenant Account (Demo Isolation)
            </p>
            <select
              value={companyId}
              onChange={(e) => {
                setCompanyId(e.target.value);
                setFeedback(null);
              }}
              aria-label="Select demo company account"
              className="mt-0.5 bg-transparent text-sm font-bold text-white focus:outline-none"
            >
              {DEMO_COMPANIES.map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-950">
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300">
            <Users className="h-3.5 w-3.5 text-blue-400" />
            <span>Role:</span>
            <select
              value={actorRole}
              onChange={(e) =>
                setActorRole(e.target.value as CustomerRole | "DEALER_SALES")
              }
              aria-label="Select active role"
              className="bg-transparent font-mono text-xs text-white focus:outline-none"
            >
              <option value="BUYER_ADMIN" className="bg-slate-950">
                BUYER_ADMIN
              </option>
              <option value="BUYER_ENGINEER" className="bg-slate-950">
                BUYER_ENGINEER
              </option>
              <option value="BUYER_PROCUREMENT" className="bg-slate-950">
                BUYER_PROCUREMENT
              </option>
              <option value="BUYER_VIEWER" className="bg-slate-950">
                BUYER_VIEWER (Read-Only)
              </option>
              <option value="DEALER_SALES" className="bg-slate-950">
                DEALER_SALES (Internal)
              </option>
            </select>
          </label>
        </div>
      </div>

      {/* Portal Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {[
          { id: "rfqs", label: `RFQs & Quotes (${rfqs.length})`, icon: FileSpreadsheet },
          { id: "orders", label: `Orders & Invoices (${orders.length})`, icon: Receipt },
          { id: "overview", label: "Company & GST Profile", icon: Building2 },
          { id: "saved", label: "Saved Tooling Lists", icon: CheckCircle2 },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id as PortalTab)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer",
              activeTab === id
                ? "bg-cyan-500 text-slate-950"
                : "border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={cn(
            "rounded-xl border px-4 py-3 text-xs",
            feedback.tone === "success"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/40 bg-rose-500/10 text-rose-200"
          )}
        >
          {feedback.text}
        </div>
      )}

      {/* TAB 1: RFQ LIFECYCLE */}
      {activeTab === "rfqs" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {rfqs.length === 0 ? (
              <div className="surface-metallic rounded-2xl p-8 text-center text-xs text-slate-400">
                No RFQs found for {company.name}.
              </div>
            ) : (
              rfqs.map((rfq) => {
                const allowedNext = ALLOWED_RFQ_TRANSITIONS[rfq.status];
                const stepIdx = PIPELINE_STEPS.indexOf(
                  rfq.status === "revision" ? "quotation_sent" : rfq.status
                );
                return (
                  <article
                    key={rfq.id}
                    className="surface-metallic rounded-2xl p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs font-semibold text-cyan-400">
                          {rfq.rfqNumber} · Requested by {rfq.requesterName}
                        </p>
                        <h3 className="mt-1 text-base font-bold text-white">
                          {rfq.items[0]?.name} (Qty: {rfq.items[0]?.quantity})
                        </h3>
                      </div>
                      <span className="rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-cyan-200 uppercase">
                        {RFQ_STATUS_LABELS[rfq.status]}
                      </span>
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                      {rfq.requirements}
                    </p>

                    {rfq.attachmentNames.length > 0 && (
                      <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
                        <FileText className="h-3.5 w-3.5 text-blue-400" />
                        Attachment: {rfq.attachmentNames.join(", ")}
                      </p>
                    )}

                    {/* State Stepper */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {PIPELINE_STEPS.map((step, i) => (
                        <span
                          key={step}
                          className={cn(
                            "rounded px-2 py-0.5 text-[10px] font-medium",
                            i <= stepIdx && rfq.status !== "declined"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-slate-900 text-slate-500"
                          )}
                        >
                          {RFQ_STATUS_LABELS[step]}
                        </span>
                      ))}
                    </div>

                    {/* Quotation Snapshot */}
                    {rfq.quotation && (
                      <div className="mt-4 rounded-xl border border-blue-500/30 bg-blue-950/25 p-3.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono font-semibold text-blue-200">
                            {rfq.quotation.quoteNumber} · Rev {rfq.quotation.revision}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Valid until {rfq.quotation.validUntil}
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-4 text-slate-200">
                          <span>Subtotal: {formatInrCurrency(rfq.quotation.subtotalInr)}</span>
                          <span>GST (18%): {formatInrCurrency(rfq.quotation.gstInr)}</span>
                          <span className="font-bold text-white">
                            Total: {formatInrCurrency(rfq.quotation.totalInr)}
                          </span>
                        </div>
                      </div>
                    )}

                    {rfq.convertedOrderNumber && (
                      <p className="mt-3 text-xs font-semibold text-emerald-400">
                        Converted Order: {rfq.convertedOrderNumber}
                      </p>
                    )}

                    {/* Transition Controls */}
                    {allowedNext.length > 0 && (
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
                        <span className="text-[11px] text-slate-400">
                          Advance Workflow:
                        </span>
                        {allowedNext.map((next) => (
                          <button
                            key={next}
                            type="button"
                            onClick={() => handleTransition(rfq.id, next)}
                            className={cn(
                              "rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer",
                              next === "declined"
                                ? "border-rose-500/40 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20"
                                : "border-cyan-500/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25"
                            )}
                          >
                            → {RFQ_STATUS_LABELS[next]}
                          </button>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>

          {/* Create New RFQ Sidebar */}
          <div className="lg:col-span-4">
            <div className="surface-metallic rounded-2xl p-5">
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">
                  Create Draft RFQ
                </h3>
              </div>
              <form onSubmit={handleCreateRfq} className="mt-4 space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300">Product / Machine</label>
                  <select
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {DEMO_PRODUCTS.map((p) => (
                      <option key={p.id} value={p.id} className="bg-slate-950">
                        {p.sku} — {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value) || 1)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300">
                    Drawing / Attachment Filename (Optional)
                  </label>
                  <input
                    type="text"
                    value={attachmentName}
                    onChange={(e) => setAttachmentName(e.target.value)}
                    placeholder="e.g. Housing-Rev3.pdf"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300">
                    Technical Requirements *
                  </label>
                  <textarea
                    rows={3}
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="Taper standard, workpiece material, delivery plant..."
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 text-xs font-semibold text-white transition hover:brightness-110 cursor-pointer"
                >
                  Save Draft RFQ
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS & INVOICES */}
      {activeTab === "orders" && (
        <div className="surface-metallic overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/90 text-[11px] text-slate-400 uppercase">
                <th className="p-4">Order #</th>
                <th className="p-4">Source Quote</th>
                <th className="p-4">Status</th>
                <th className="p-4">Subtotal</th>
                <th className="p-4">GST (18%)</th>
                <th className="p-4">Total</th>
                <th className="p-4">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No converted orders for {company.name} yet.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => (
                  <tr key={ord.orderNumber}>
                    <td className="p-4 font-mono font-semibold text-cyan-400">
                      {ord.orderNumber}
                    </td>
                    <td className="p-4 font-mono text-slate-300">
                      {ord.sourceQuoteNumber}
                    </td>
                    <td className="p-4 uppercase text-emerald-300">
                      {ord.status}
                    </td>
                    <td className="p-4 text-slate-200">
                      {formatInrCurrency(ord.subtotalInr)}
                    </td>
                    <td className="p-4 text-slate-400">
                      {formatInrCurrency(ord.gstInr)}
                    </td>
                    <td className="p-4 font-bold text-white">
                      {formatInrCurrency(ord.totalInr)}
                    </td>
                    <td className="p-4 font-mono text-blue-300">
                      {ord.invoiceNumber}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: COMPANY & GST PROFILE */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="surface-metallic rounded-2xl p-6 lg:col-span-6">
            <h2 className="text-base font-bold text-white">
              Company Profile & GST Registration
            </h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-4 border-b border-slate-800/80 pb-2">
                <dt className="text-slate-400">Legal Name</dt>
                <dd className="font-semibold text-white">{company.name}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-800/80 pb-2">
                <dt className="text-slate-400">GSTIN</dt>
                <dd className="inline-flex items-center gap-1.5 font-mono text-cyan-300">
                  {company.gstin}
                  {gstinValid && (
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-800/80 pb-2">
                <dt className="text-slate-400">Customer Group</dt>
                <dd className="font-mono text-white">{company.customerGroup}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-800/80 pb-2">
                <dt className="text-slate-400">Billing Address</dt>
                <dd className="text-right text-slate-200">{company.billingAddress}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-400">Shipping Address</dt>
                <dd className="text-right text-slate-200">{company.shippingAddress}</dd>
              </div>
            </dl>
          </div>

          <div className="surface-metallic rounded-2xl p-6 lg:col-span-6">
            <h2 className="text-base font-bold text-white">
              Authorized Company Users (RBAC)
            </h2>
            <div className="mt-4 space-y-3">
              {company.users.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">{u.name}</p>
                    <p className="text-slate-400">
                      {u.designation} · {u.email}
                    </p>
                  </div>
                  <span className="rounded border border-blue-500/35 bg-blue-500/10 px-2 py-0.5 font-mono text-[10px] text-blue-300">
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SAVED TOOLING LISTS */}
      {activeTab === "saved" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {DEMO_PRODUCTS.slice(0, 3).map((product) => (
            <div key={product.id} className="surface-metallic rounded-2xl p-5">
              <p className="font-mono text-[10px] text-cyan-400">
                {product.sku} · Saved Standard List
              </p>
              <Link
                href={`/products/${product.slug}`}
                className="mt-1 block text-sm font-bold text-white hover:text-cyan-300"
              >
                {product.name}
              </Link>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => addToRfq(product)}
                  className="flex-1 rounded-lg border border-blue-500/40 bg-blue-600/15 py-2 text-[11px] font-semibold text-blue-200 cursor-pointer"
                >
                  Add to RFQ
                </button>
                {product.pricingPolicy === "public_checkout" && (
                  <button
                    type="button"
                    onClick={() => addToCart(product)}
                    className="flex-1 rounded-lg bg-cyan-500 py-2 text-[11px] font-semibold text-slate-950 cursor-pointer"
                  >
                    Reorder
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
