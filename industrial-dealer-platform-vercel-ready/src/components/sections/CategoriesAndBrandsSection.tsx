"use client";

import React from "react";
import {
  Cog,
  Cpu,
  Disc,
  Drill,
  Droplets,
  Globe2,
  Layers,
  ShieldCheck,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";
import {
  PARTNER_BRANDS,
  PRODUCT_CATEGORIES,
} from "@/data/demo-catalog";
import type { ProductCategory } from "@/types/catalog";
import { IndustrialBadge } from "@/components/ui/IndustrialBadge";

const CATEGORY_ICONS: Record<ProductCategory["iconKey"], React.ComponentType<{ className?: string }>> = {
  cnc: Cpu,
  cutting: Sparkles,
  milling: Disc,
  turning: Zap,
  drilling: Drill,
  inserts: Layers,
  holders: Cog,
  collets: ShieldCheck,
  accessories: Wrench,
  consumables: Droplets,
  spares: Cog,
};

interface CategoriesAndBrandsSectionProps {
  selectedCategorySlug: string;
  onSelectCategory: (slug: string) => void;
}

export function CategoriesAndBrandsSection({
  selectedCategorySlug,
  onSelectCategory,
}: CategoriesAndBrandsSectionProps) {
  const handleCategoryClick = (slug: string) => {
    onSelectCategory(slug);
    const el = document.getElementById("catalogue");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* SECTION 6: Industrial Product Categories */}
      <section
        id="categories"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <IndustrialBadge tone="blue">11 Industrial Product Lines</IndustrialBadge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Engineered Product Categories
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-400">
              From 5-axis capital machinery to sub-micron carbide inserts and spindle
              spares—structured for procurement teams and shop-floor engineers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCategoryClick("all")}
            className="text-xs font-semibold tracking-wider text-cyan-300 uppercase hover:text-cyan-200 cursor-pointer"
          >
            View All Demo SKUs →
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCT_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category.iconKey];
            const isActive = selectedCategorySlug === category.slug;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleCategoryClick(category.slug)}
                className={`surface-metallic surface-metallic-hover group flex flex-col justify-between rounded-xl p-5 text-left cursor-pointer ${
                  isActive ? "border-cyan-400/70 ring-1 ring-cyan-400/40" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-500/25 bg-cyan-500/10 text-cyan-300 transition group-hover:bg-cyan-500/20">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[11px] text-slate-400">
                      ~{category.skuCountDemo} SKUs
                    </span>
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-white group-hover:text-cyan-200">
                    {category.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {category.shortDescription}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-[11px]">
                  <span className="text-slate-400">{category.purchaseMode}</span>
                  <span className="font-medium text-cyan-300 group-hover:translate-x-0.5 transition">
                    Filter →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 7: Featured International Brands */}
      <section
        id="brands"
        className="border-y border-slate-800/80 bg-[#080d16]/85 py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <IndustrialBadge tone="cyan">Authorized Multi-Brand Dealer</IndustrialBadge>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                International Engineering Partners
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-400">
                Representing leading machine-tool and cutting-tool manufacturers across
                Japan, Germany, Switzerland, Sweden, and Italy. Demo partner names shown.
              </p>
            </div>
            <span className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-mono text-[11px] text-slate-400">
              Single-Dealer Warranty & OEM Traceability
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PARTNER_BRANDS.map((brand) => (
              <div
                key={brand.id}
                className="surface-metallic surface-metallic-hover rounded-xl p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] tracking-widest text-cyan-400 uppercase">
                      {brand.badgeText}
                    </p>
                    <h3 className="mt-1 text-base font-bold tracking-wide text-white">
                      {brand.name}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300">
                    <Globe2 className="h-3 w-3 text-cyan-400" />
                    {brand.country}
                  </span>
                </div>
                <p className="mt-3 text-xs text-slate-300">{brand.specialty}</p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-[11px] text-slate-400">
                  <span>Authorized India Partner since {brand.authorizedSince}</span>
                  <span className="font-mono text-slate-500">DEMO BRAND</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
