import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/sections/Footer";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { IndustrialBadge } from "@/components/ui/IndustrialBadge";

export const metadata = {
  title: "Server-Validated Checkout & GST Preview",
  description:
    "Preview contract/group/promo/public pricing precedence and CGST/SGST vs IGST tax breakdowns.",
};

export default function CheckoutPage() {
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
          <span className="text-slate-200">Checkout Preview</span>
        </nav>

        <IndustrialBadge tone="cyan">
          Phase 6 · Server-Side Pricing & GST Engine
        </IndustrialBadge>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          B2B Checkout & Tax Preview
        </h1>
        <p className="mt-2 mb-8 max-w-3xl text-sm text-slate-400">
          Demonstrates decimal-safe INR arithmetic, tenant-isolated pricing
          precedence, and Indian GST calculation with live payments strictly
          disabled.
        </p>

        <CheckoutClient />
      </main>

      <Footer />
    </div>
  );
}
