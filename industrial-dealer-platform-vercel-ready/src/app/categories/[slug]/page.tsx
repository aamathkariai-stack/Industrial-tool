import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategoryBySlug } from "@/lib/catalog-service";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/sections/Footer";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";
import { IndustrialBadge } from "@/components/ui/IndustrialBadge";

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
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
          <Link href="/products" className="hover:text-cyan-300">
            Catalogue
          </Link>
          <span>/</span>
          <span className="text-slate-200">{category.name}</span>
        </nav>

        <div className="surface-metallic mb-8 rounded-2xl p-6 sm:p-8">
          <IndustrialBadge tone="blue">{category.purchaseMode}</IndustrialBadge>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
            {category.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            {category.shortDescription} Target assortment size: ~
            {category.skuCountDemo} SKUs.
          </p>
        </div>

        <CatalogExplorer initialCategory={category.slug} lockCategory />
      </main>

      <Footer />
    </div>
  );
}
