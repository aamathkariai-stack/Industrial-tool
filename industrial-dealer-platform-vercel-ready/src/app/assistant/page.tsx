import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/sections/Footer";
import { AssistantClient } from "@/components/assistant/AssistantClient";
import { IndustrialBadge } from "@/components/ui/IndustrialBadge";

export const metadata = {
  title: "Grounded AI Industrial Product Assistant",
  description:
    "Ask technical product and tooling compatibility questions answered strictly from approved catalogue records.",
};

export default function AssistantPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex items-center gap-2 text-xs text-slate-400"
        >
          <Link href="/" className="hover:text-cyan-300">
            Home
          </Link>
          <span>/</span>
          <span className="text-slate-200">AI Product Assistant</span>
        </nav>

        <IndustrialBadge tone="cyan">
          Phase 8 · Grounded Industrial AI Assistant
        </IndustrialBadge>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Verified Tooling & Product Assistant
        </h1>
        <p className="mt-2 mb-8 max-w-2xl text-sm text-slate-400">
          Retrieves answers verbatim from approved catalogue specs and
          compatibility records. Never invents tolerances, prices, live stock,
          or unverified approvals.
        </p>

        <AssistantClient />
      </main>

      <Footer />
    </div>
  );
}
