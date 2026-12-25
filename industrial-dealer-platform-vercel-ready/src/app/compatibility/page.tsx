import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/sections/Footer";
import { CompatibilityGovernanceClient } from "@/components/compatibility/CompatibilityGovernanceClient";
import { IndustrialBadge } from "@/components/ui/IndustrialBadge";

export const metadata = {
  title: "Machine-to-Tool Compatibility Matrix & Governance",
  description:
    "Inspect approved machine-to-tool compatibility records and test the technical engineering approval workflow.",
};

export default function CompatibilityPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex items-center gap-2 text-xs text-slate-400"
        >
          <Link href="/" className="hover:text-cyan-300">
            Home
          </Link>
          <span>/</span>
          <span className="text-slate-200">Compatibility Matrix</span>
        </nav>

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <IndustrialBadge tone="cyan">
              Phase 4 · Technical Compatibility Governance
            </IndustrialBadge>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Machine-to-Tool Compatibility Matrix
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-slate-400">
              Customer views display only technically approved records (
              <span className="font-mono text-emerald-300">confirmed_compatible</span>{" "}
              and <span className="font-mono text-amber-300">conditional</span>).
              AI-suggested mappings remain blocked from approval until reviewed by a
              named engineering specialist.
            </p>
          </div>
          <Link
            href="/#connectivity"
            className="rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
          >
            Open 3D CNC Viewer →
          </Link>
        </div>

        <CompatibilityGovernanceClient />
      </main>

      <Footer />
    </div>
  );
}
