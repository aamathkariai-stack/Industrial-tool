import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Globe2 } from "lucide-react";
import { getBrandBySlug } from "@/lib/catalog-service";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/sections/Footer";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";
import { IndustrialBadge } from "@/components/ui/IndustrialBadge";

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const brand = getBrandBySlug(slug);

  if (!brand) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-xs text-slate-400"
        >
          <Link href="/" className="hover:text-cyan-300">
            Home
          </Link>
          <span>/</span>
          <Link href="/brands" className="hover:text-cyan-300">
            Brands
          </Link>
          <span>/</span>
          <span className="text-slate-200">{brand.name}</span>
        </nav>

        <div className="surface-metallic mb-8 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <IndustrialBadge tone="cyan">{brand.badgeText}</IndustrialBadge>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
                {brand.name}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300">
                {brand.specialty}. Authorized dealer partner in India since{" "}
                {brand.authorizedSince}. (Demo Partner Record)
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200">
              <Globe2 className="h-4 w-4 text-cyan-400" />
              Origin: {brand.country}
            </span>
          </div>
        </div>

        <CatalogExplorer initialBrand={brand.slug} lockBrand />
      </main>

      <Footer />
    </div>
  );
}
