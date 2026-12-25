import React from "react";
import Link from "next/link";
import { ArrowRight, Globe2 } from "lucide-react";
import { getAllBrands, searchCatalogProducts } from "@/lib/catalog-service";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/sections/Footer";
import { IndustrialBadge } from "@/components/ui/IndustrialBadge";

export const metadata = {
  title: "Authorized International Brands Directory",
  description:
    "Explore international machine-tool and cutting-tool manufacturers represented by our authorized Indian dealership.",
};

export default function BrandsDirectoryPage() {
  const brands = getAllBrands();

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
          <span className="text-slate-200">Brands</span>
        </nav>

        <IndustrialBadge tone="cyan">Authorized Multi-Brand Directory</IndustrialBadge>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          International OEM Partners
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">
          One authorized Indian dealer backing genuine OEM warranty,
          application support, and traceable tooling supply. Demo brand names
          displayed.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((brand) => {
            const count = searchCatalogProducts({ brand: brand.slug }).total;
            return (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className="surface-metallic surface-metallic-hover group flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] tracking-widest text-cyan-400 uppercase">
                        {brand.badgeText}
                      </p>
                      <h2 className="mt-1 text-xl font-bold text-white group-hover:text-cyan-200">
                        {brand.name}
                      </h2>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300">
                      <Globe2 className="h-3 w-3 text-cyan-400" />
                      {brand.country}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-slate-300">{brand.specialty}</p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                  <span className="font-mono text-slate-400">
                    {count} Demo SKU{count === 1 ? "" : "s"} · Since{" "}
                    {brand.authorizedSince}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-cyan-300">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
