"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  History,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  HelpCircle,
} from "lucide-react";
import { DEMO_MACHINE_MODEL } from "@/data/demo-catalog";
import { COMPATIBILITY_STATUS_META } from "@/lib/compatibility";
import {
  type CompatibilityAuditEntry,
  listAuditEntries,
  listCompatibilityRecords,
  submitCompatibilityReview,
} from "@/lib/compatibility-governance";
import type { CompatibilityStatus } from "@/types/catalog";
import { cn } from "@/lib/cn";

type ViewTab = "customer_matrix" | "review_console";

const STATUS_ICON: Record<
  CompatibilityStatus,
  React.ComponentType<{ className?: string }>
> = {
  confirmed_compatible: CheckCircle2,
  conditional: ShieldAlert,
  incompatible: ShieldX,
  unknown: HelpCircle,
};

export function CompatibilityGovernanceClient() {
  const [activeTab, setActiveTab] = useState<ViewTab>("customer_matrix");
  const [componentFilter, setComponentFilter] = useState<string>("all");
  const [versionTick, setVersionTick] = useState(0);

  // Review console state
  const [selectedRecordId, setSelectedRecordId] =
    useState<string>("comp-demo-unk-002");
  const [reviewer, setReviewer] = useState("R. Deshmukh, Lead Applications Eng.");
  const [reviewerType, setReviewerType] = useState<
    "human_engineer" | "ai_assistant"
  >("human_engineer");
  const [nextStatus, setNextStatus] = useState<CompatibilityStatus>(
    "confirmed_compatible"
  );
  const [evidenceReference, setEvidenceReference] = useState(
    "ENG-DOC-2026-ATC-SF16"
  );
  const [technicalConditions, setTechnicalConditions] = useState(
    "Verified gauge-line swing arc clearance in 30-station ATC pocket (Demo)."
  );
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const records = useMemo(() => {
    void versionTick;
    return listCompatibilityRecords({
      componentId: componentFilter === "all" ? undefined : componentFilter,
      customerSafeOnly: activeTab === "customer_matrix",
    });
  }, [componentFilter, activeTab, versionTick]);

  const allRecordsForSelect = useMemo(() => {
    void versionTick;
    return listCompatibilityRecords({ customerSafeOnly: false });
  }, [versionTick]);

  const auditEntries: CompatibilityAuditEntry[] = useMemo(() => {
    void versionTick;
    return listAuditEntries();
  }, [versionTick]);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitCompatibilityReview({
      recordId: selectedRecordId,
      nextStatus,
      reviewer,
      reviewerType,
      evidenceReference,
      technicalConditions,
    });

    if (!res.ok) {
      setFeedback({ tone: "error", message: res.error });
      return;
    }

    setFeedback({
      tone: "success",
      message: `Updated ${res.record.id} to ${res.record.status} (${res.record.version}) with audit event logged.`,
    });
    setVersionTick((n) => n + 1);
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher & Component Filter */}
      <div className="surface-metallic flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("customer_matrix")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer",
              activeTab === "customer_matrix"
                ? "bg-cyan-500 text-slate-950"
                : "border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
            )}
          >
            <ShieldCheck className="h-4 w-4" />
            Approved Customer Matrix
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("review_console")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer",
              activeTab === "review_console"
                ? "bg-blue-600 text-white"
                : "border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
            )}
          >
            <ShieldAlert className="h-4 w-4" />
            Engineering Review Console (Demo)
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-300">
          <span className="text-slate-400">Subsystem:</span>
          <select
            value={componentFilter}
            onChange={(e) => setComponentFilter(e.target.value)}
            aria-label="Filter compatibility by machine component"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
          >
            <option value="all" className="bg-slate-950">
              All {DEMO_MACHINE_MODEL.code} Subsystems
            </option>
            {DEMO_MACHINE_MODEL.components.map((comp) => (
              <option
                key={comp.componentId}
                value={comp.componentId}
                className="bg-slate-950"
              >
                {comp.componentId} — {comp.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Compatibility Matrix Table */}
      <div className="surface-metallic overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[820px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/90 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              <th className="p-4">Subsystem / Component ID</th>
              <th className="p-4">Product / SKU</th>
              <th className="p-4">Status</th>
              <th className="p-4">Technical Conditions & Evidence</th>
              <th className="p-4">Reviewer / Version</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {records.map((entry) => {
              const meta = COMPATIBILITY_STATUS_META[entry.record.status];
              const Icon = STATUS_ICON[entry.record.status];
              return (
                <tr key={entry.record.id} className="hover:bg-slate-900/40">
                  <td className="p-4 align-top">
                    <p className="font-mono text-[11px] font-semibold text-cyan-400">
                      {entry.record.componentId}
                    </p>
                    <p className="mt-0.5 text-slate-200">{entry.componentLabel}</p>
                    <p className="mt-0.5 text-[10px] text-slate-500">
                      {entry.interfaceStandard}
                    </p>
                  </td>
                  <td className="p-4 align-top">
                    <p className="font-mono text-[10px] text-slate-400">
                      {entry.productSku} · {entry.brandName}
                    </p>
                    {entry.productSlug ? (
                      <Link
                        href={`/products/${entry.productSlug}`}
                        className="mt-0.5 block font-semibold text-white hover:text-cyan-300"
                      >
                        {entry.productName}
                      </Link>
                    ) : (
                      <p className="mt-0.5 font-semibold text-white">
                        {entry.productName}
                      </p>
                    )}
                  </td>
                  <td className="p-4 align-top">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[10px] font-semibold uppercase whitespace-nowrap",
                        meta.badgeClass
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {meta.label}
                    </span>
                  </td>
                  <td className="p-4 align-top">
                    <p className="max-w-xs leading-relaxed text-slate-300">
                      {entry.record.technicalConditions}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-cyan-300/80">
                      Ref: {entry.record.evidenceReference}
                    </p>
                  </td>
                  <td className="p-4 align-top font-mono text-[10px] text-slate-400">
                    <p className="text-slate-200">{entry.record.reviewer}</p>
                    <p className="mt-1">
                      {entry.record.version} · {entry.record.approvalDate}
                    </p>
                    <p>Effective: {entry.record.effectiveDate}</p>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Engineering Review Form & Audit Log (Only in Review Console Tab) */}
      {activeTab === "review_console" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="surface-metallic rounded-2xl p-6 lg:col-span-7">
            <h2 className="text-base font-bold text-white">
              Submit Technical Compatibility Decision
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Governance Rule: Only a named human engineering reviewer can set{" "}
              <span className="font-mono text-emerald-300">confirmed_compatible</span>{" "}
              or <span className="font-mono text-amber-300">conditional</span>.
              Switch reviewer type to <em>AI Assistant</em> to verify the hard
              rejection guard.
            </p>

            <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Compatibility Record
                  </label>
                  <select
                    value={selectedRecordId}
                    onChange={(e) => setSelectedRecordId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {allRecordsForSelect.map((item) => (
                      <option
                        key={item.record.id}
                        value={item.record.id}
                        className="bg-slate-950"
                      >
                        {item.record.id} — {item.productSku} ({item.record.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Next Compatibility Status
                  </label>
                  <select
                    value={nextStatus}
                    onChange={(e) =>
                      setNextStatus(e.target.value as CompatibilityStatus)
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="confirmed_compatible" className="bg-slate-950">
                      confirmed_compatible
                    </option>
                    <option value="conditional" className="bg-slate-950">
                      conditional
                    </option>
                    <option value="incompatible" className="bg-slate-950">
                      incompatible
                    </option>
                    <option value="unknown" className="bg-slate-950">
                      unknown
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Reviewer Actor Type
                  </label>
                  <select
                    value={reviewerType}
                    onChange={(e) =>
                      setReviewerType(
                        e.target.value as "human_engineer" | "ai_assistant"
                      )
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="human_engineer" className="bg-slate-950">
                      Human Engineer (Authorized)
                    </option>
                    <option value="ai_assistant" className="bg-slate-950">
                      AI Assistant (Blocked from Approval)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Reviewer Name & Role
                  </label>
                  <input
                    type="text"
                    value={reviewer}
                    onChange={(e) => setReviewer(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Evidence / Datasheet Reference ID
                </label>
                <input
                  type="text"
                  value={evidenceReference}
                  onChange={(e) => setEvidenceReference(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Technical Conditions / Rationale
                </label>
                <textarea
                  rows={2}
                  value={technicalConditions}
                  onChange={(e) => setTechnicalConditions(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              {feedback && (
                <div
                  className={cn(
                    "rounded-xl border px-3.5 py-2.5 text-xs",
                    feedback.tone === "success"
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                      : "border-rose-500/40 bg-rose-500/10 text-rose-200"
                  )}
                >
                  {feedback.message}
                </div>
              )}

              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-xs font-semibold text-white transition hover:brightness-110 cursor-pointer"
              >
                Record Governance Decision
              </button>
            </form>
          </div>

          {/* Audit History */}
          <div className="surface-metallic rounded-2xl p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-cyan-400" />
              <h2 className="text-base font-bold text-white">
                Compatibility Audit Log ({auditEntries.length})
              </h2>
            </div>
            <div className="mt-4 max-h-[340px] space-y-3 overflow-y-auto pr-1">
              {auditEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-[11px]"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                    <span className="text-cyan-400">{entry.recordId}</span>
                    <span className="text-slate-500">
                      {entry.timestamp.slice(0, 10)}
                    </span>
                  </div>
                  <p className="mt-1 font-medium text-white">
                    {entry.previousStatus} → {entry.nextStatus}
                  </p>
                  <p className="mt-1 text-slate-400">{entry.note}</p>
                  <p className="mt-1 font-mono text-[10px] text-slate-500">
                    {entry.reviewer} · {entry.evidenceReference}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
