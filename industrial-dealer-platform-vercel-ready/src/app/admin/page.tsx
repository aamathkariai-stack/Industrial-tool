import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/sections/Footer";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { IndustrialBadge } from "@/components/ui/IndustrialBadge";

export const metadata = {
  title: "Dealer Admin Dashboard & Operations Portal",
  description:
    "Internal dealer operations for catalog bulk CSV import, 3D asset registry, compatibility governance, RFQs, and audit logs.",
};

export default function AdminPage() {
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
          <span className="text-slate-200">Dealer Admin</span>
        </nav>

        <IndustrialBadge tone="blue">
          Phase 7 · Dealer Operations Portal (Demo Mode)
        </IndustrialBadge>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Industrial Dealer Admin Dashboard
        </h1>
        <p className="mt-2 mb-8 max-w-3xl text-sm text-slate-400">
          Centralized operations hub for catalogue bulk CSV import validation,
          3D asset manifest monitoring, technical compatibility approvals, RFQ
          workflows, and immutable audit logs. RBAC authentication enforces
          staff-only access once connected to PostgreSQL.
        </p>

        <AdminDashboardClient />
      </main>

      <Footer />
    </div>
  );
}
