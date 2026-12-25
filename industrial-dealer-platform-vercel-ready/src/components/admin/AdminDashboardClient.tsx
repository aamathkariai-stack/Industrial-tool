"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Box,
  Building2,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  History,
  ShieldCheck,
  Upload,
} from "lucide-react";
import {
  DEMO_PRODUCTS,
  PARTNER_BRANDS,
  PRODUCT_CATEGORIES,
} from "@/data/demo-catalog";
import { PHASE3_ASSET_MANIFESTS } from "@/lib/asset-manifest";
import {
  listAuditEntries,
  listCompatibilityRecords,
} from "@/lib/compatibility-governance";
import {
  DEMO_COMPANIES,
  listOrdersForCompany,
  listRfqsForCompany,
} from "@/lib/rfq-workflow";
import {
  SAMPLE_PRODUCT_CSV,
  type CsvImportValidationReport,
  validateBulkProductCsv,
} from "@/lib/admin-csv-import";
import { cn } from "@/lib/cn";

type AdminTab = "overview" | "import" | "assets" | "audit";

export function AdminDashboardClient() {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [csvText, setCsvText] = useState(SAMPLE_PRODUCT_CSV);
  const [report, setReport] = useState<CsvImportValidationReport | null>(null);

  const compatAll = useMemo(
    () => listCompatibilityRecords({ customerSafeOnly: false }),
    []
  );
  const auditEntries = useMemo(() => listAuditEntries(), []);
  const totalRfqs = useMemo(
    () =>
      DEMO_COMPANIES.reduce(
        (sum, c) => sum + listRfqsForCompany(c.id).length,
        0
      ),
    []
  );
  const totalOrders = useMemo(
    () =>
      DEMO_COMPANIES.reduce(
        (sum, c) => sum + listOrdersForCompany(c.id).length,
        0
      ),
    []
  );

  const handleValidateCsv = () => {
    setReport(validateBulkProductCsv(csvText));
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          {
            label: "Catalogue SKUs (Demo)",
            value: `${DEMO_PRODUCTS.length}`,
            sub: `${PRODUCT_CATEGORIES.length} categories · ${PARTNER_BRANDS.length} brands`,
            icon: Database,
          },
          {
            label: "Compatibility Records",
            value: `${compatAll.length}`,
            sub: "4-status governed matrix",
            icon: ShieldCheck,
          },
          {
            label: "Active B2B Companies",
            value: `${DEMO_COMPANIES.length}`,
            sub: `${totalRfqs} RFQs · ${totalOrders} orders`,
            icon: Building2,
          },
          {
            label: "3D Asset Manifests",
            value: `${Object.keys(PHASE3_ASSET_MANIFESTS).length}`,
            sub: "Draco GLB slot ready",
            icon: Box,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="surface-metallic rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
                  {kpi.label}
                </p>
                <Icon className="h-4 w-4 text-cyan-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">{kpi.value}</p>
              <p className="mt-1 text-[11px] text-slate-400">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {[
          { id: "overview", label: "Operations Overview", icon: Activity },
          { id: "import", label: "Bulk CSV Import Validator", icon: Upload },
          { id: "assets", label: "3D Asset Registry", icon: Box },
          { id: "audit", label: `Audit Logs (${auditEntries.length})`, icon: History },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id as AdminTab)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer",
              activeTab === id
                ? "bg-cyan-500 text-slate-950"
                : "border border-slate-800 bg-slate-900/70 text-slate-300 hover:text-white"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: OPERATIONS OVERVIEW */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Compatibility Approvals",
              desc: "Review AI-suggested tooling mappings, attach datasheet evidence, and approve status changes.",
              href: "/compatibility",
              cta: "Open Review Console →",
              icon: ShieldCheck,
            },
            {
              title: "RFQ & Quotation Operations",
              desc: "Assign regional sales engineers, issue revised GST quotations, and convert accepted quotes.",
              href: "/portal",
              cta: "Open RFQ Workspace →",
              icon: FileSpreadsheet,
            },
            {
              title: "Catalogue & Pricing",
              desc: "Inspect SKU inventory flags, HSN codes, 3D readiness, and server-resolved contract pricing.",
              href: "/products",
              cta: "Open Catalogue →",
              icon: Database,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="surface-metallic flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <Icon className="h-5 w-5 text-cyan-400" />
                  <h2 className="mt-3 text-base font-bold text-white">
                    {card.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {card.desc}
                  </p>
                </div>
                <Link
                  href={card.href}
                  className="mt-5 inline-flex text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                >
                  {card.cta}
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: BULK CSV IMPORT VALIDATOR */}
      {activeTab === "import" && (
        <div className="surface-metallic space-y-4 rounded-2xl p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white">
                Bulk CSV Product Import Validator
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Dry-run Zod validation checks required headers, pricing policies,
                numeric INR prices, and duplicate SKUs before PostgreSQL ingestion.
              </p>
            </div>
            <button
              type="button"
              onClick={handleValidateCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-xs font-semibold text-white transition hover:brightness-110 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              Validate CSV Batch
            </button>
          </div>

          <textarea
            rows={6}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            aria-label="Bulk product CSV input"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 font-mono text-xs text-cyan-100 focus:border-cyan-400 focus:outline-none"
          />

          {report && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-xs">
                <p className="flex items-center gap-1.5 font-bold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Valid Rows Ready ({report.validRows.length} / {report.totalRows})
                </p>
                <ul className="mt-2 space-y-1 font-mono text-[11px] text-emerald-100">
                  {report.validRows.map((row) => (
                    <li key={row.sku}>
                      {row.sku} — {row.name} ({row.pricingPolicy})
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs">
                <p className="flex items-center gap-1.5 font-bold text-rose-300">
                  <AlertTriangle className="h-4 w-4" />
                  Validation Errors ({report.errors.length})
                </p>
                {report.errors.length === 0 ? (
                  <p className="mt-2 text-rose-100/80">No errors detected.</p>
                ) : (
                  <ul className="mt-2 space-y-1 font-mono text-[11px] text-rose-100">
                    {report.errors.map((err, idx) => (
                      <li key={idx}>
                        Row {err.rowNumber} ({err.sku || "N/A"}): {err.message}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: 3D ASSET REGISTRY */}
      {activeTab === "assets" && (
        <div className="surface-metallic overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/90 text-[11px] text-slate-400 uppercase">
                <th className="p-4">Asset ID</th>
                <th className="p-4">Target</th>
                <th className="p-4">Mode</th>
                <th className="p-4">Preset / GLB URL</th>
                <th className="p-4">Hotspots</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {Object.values(PHASE3_ASSET_MANIFESTS).map((asset) => (
                <tr key={asset.assetId}>
                  <td className="p-4 font-mono text-cyan-400">{asset.assetId}</td>
                  <td className="p-4 text-slate-200">
                    {asset.targetType} · {asset.targetRef}
                  </td>
                  <td className="p-4 font-mono text-amber-300">{asset.mode}</td>
                  <td className="p-4 font-mono text-slate-300">
                    {asset.glbUrl ?? asset.proceduralPreset}
                  </td>
                  <td className="p-4 text-slate-300">{asset.hotspots.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: AUDIT LOGS */}
      {activeTab === "audit" && (
        <div className="surface-metallic space-y-3 rounded-2xl p-6">
          <h2 className="text-base font-bold text-white">
            Immutable Governance Audit Log
          </h2>
          {auditEntries.map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs"
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-cyan-400">{entry.recordId}</span>
                <span className="text-slate-500">{entry.timestamp}</span>
              </div>
              <p className="mt-1 font-medium text-white">
                {entry.previousStatus} → {entry.nextStatus}
              </p>
              <p className="mt-1 text-slate-400">{entry.note}</p>
              <p className="mt-1 font-mono text-[10px] text-slate-500">
                Actor: {entry.reviewer} · Ref: {entry.evidenceReference}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
