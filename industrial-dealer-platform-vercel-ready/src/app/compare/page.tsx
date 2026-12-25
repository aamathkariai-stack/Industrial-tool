import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/sections/Footer";
import { CompareMatrixClient } from "@/components/catalog/CompareMatrixClient";
import { IndustrialBadge } from "@/components/ui/IndustrialBadge";

export const metadata = {
  title: "Product Specification Comparison",
  description:
    "Compare technical specifications, HSN/GST metadata, availability, and pricing policies side by side.",
};

export default function ComparePage() {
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
          <Link href="/products" className="hover:text-cyan-300">
            Catalogue
          </Link>
          <span>/</span>
          <span className="text-slate-200">Compare</span>
        </nav>

        <IndustrialBadge tone="cyan">Engineering Comparison Tool</IndustrialBadge>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
          Side-by-Side Product Comparison
        </h1>
        <p className="mt-2 mb-8 max-w-2xl text-sm text-slate-400">
          Evaluate tolerances, taper standards, HSN codes, and purchase modes
          across up to 4 selected SKUs.
        </p>

        <CompareMatrixClient />
      </main>

      <Footer />
    </div>
  );
}
