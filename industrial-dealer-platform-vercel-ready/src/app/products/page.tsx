import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/sections/Footer";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";
import { IndustrialBadge } from "@/components/ui/IndustrialBadge";

export const metadata = {
  title: "Industrial Product Catalogue & SKU Lookup",
  description:
    "Search and filter CNC machines, solid carbide cutting tools, tool holders, collets, inserts, and spare parts.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; brand?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="mb-3 flex items-center gap-2 text-xs text-slate-400"
            >
              <Link href="/" className="hover:text-cyan-300">
                Home
              </Link>
              <span>/</span>
              <span className="text-slate-200">Catalogue</span>
            </nav>
            <IndustrialBadge tone="cyan">
              Phase 2 · Search & Multi-Facet Catalogue
            </IndustrialBadge>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Industrial Product Catalogue
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-400">
              Filter by category, authorized brand, purchase mode, stock
              availability, or 3D readiness. Demo SKUs shown; PostgreSQL +
              Meilisearch adapter schema is ready in <span className="font-mono text-slate-300">prisma/schema.prisma</span>.
            </p>
          </div>
        </div>

        <CatalogExplorer
          initialQuery={params.q ?? ""}
          initialCategory={params.category ?? "all"}
          initialBrand={params.brand ?? "all"}
        />
      </main>

      <Footer />
    </div>
  );
}
