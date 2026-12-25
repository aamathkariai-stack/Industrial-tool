"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  Box,
  Filter,
  GitCompare,
  Search,
  X,
} from "lucide-react";
import {
  searchCatalogProducts,
  type ProductSearchParams,
} from "@/lib/catalog-service";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { ProductCard } from "@/components/catalog/ProductCard";

interface CatalogExplorerProps {
  initialQuery?: string;
  initialCategory?: string;
  initialBrand?: string;
  lockCategory?: boolean;
  lockBrand?: boolean;
}

export function CatalogExplorer({
  initialQuery = "",
  initialCategory = "all",
  initialBrand = "all",
  lockCategory = false,
  lockBrand = false,
}: CatalogExplorerProps) {
  const { compareIds, clearCompare } = useWorkspace();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [brand, setBrand] = useState(initialBrand);
  const [pricingPolicy, setPricingPolicy] =
    useState<ProductSearchParams["pricingPolicy"]>("all");
  const [availability, setAvailability] =
    useState<ProductSearchParams["availability"]>("all");
  const [has3dOnly, setHas3dOnly] = useState(false);
  const [sort, setSort] =
    useState<NonNullable<ProductSearchParams["sort"]>>("featured");
  const [page, setPage] = useState(1);

  const result = useMemo(
    () =>
      searchCatalogProducts({
        q: query,
        category,
        brand,
        pricingPolicy,
        availability,
        has3dOnly,
        sort,
        page,
        pageSize: 9,
      }),
    [query, category, brand, pricingPolicy, availability, has3dOnly, sort, page]
  );

  const resetAllFilters = () => {
    setQuery("");
    if (!lockCategory) setCategory("all");
    if (!lockBrand) setBrand("all");
    setPricingPolicy("all");
    setAvailability("all");
    setHas3dOnly(false);
    setSort("featured");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Search & Multi-Facet Filter Bar */}
      <div className="surface-metallic rounded-2xl p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-cyan-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search SKU, MPN, Brand, Application, or Spec (e.g. BT40, AlTiN, CNMG)..."
              aria-label="Search industrial catalogue"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-9 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                aria-label="Clear search query"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <label className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-slate-300">
            <ArrowUpDown className="h-3.5 w-3.5 text-cyan-400" />
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as NonNullable<ProductSearchParams["sort"]>);
                setPage(1);
              }}
              aria-label="Sort products"
              className="bg-transparent text-xs font-medium text-white focus:outline-none"
            >
              <option value="featured" className="bg-slate-950">
                Sort: Featured
              </option>
              <option value="price_asc" className="bg-slate-950">
                Price: Low to High
              </option>
              <option value="price_desc" className="bg-slate-950">
                Price: High to Low
              </option>
              <option value="name_asc" className="bg-slate-950">
                Name: A → Z
              </option>
              <option value="sku_asc" className="bg-slate-950">
                SKU: Ascending
              </option>
            </select>
          </label>
        </div>

        {/* Facets */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-slate-800/80 pt-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            <Filter className="h-3.5 w-3.5 text-cyan-400" />
            Facets:
          </span>

          {!lockCategory && (
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              aria-label="Category facet"
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="all" className="bg-slate-950">
                All Categories
              </option>
              {result.facets.categories.map((cat) => (
                <option key={cat.slug} value={cat.slug} className="bg-slate-950">
                  {cat.name} ({cat.count})
                </option>
              ))}
            </select>
          )}

          {!lockBrand && (
            <select
              value={brand}
              onChange={(e) => {
                setBrand(e.target.value);
                setPage(1);
              }}
              aria-label="Brand facet"
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="all" className="bg-slate-950">
                All Brands
              </option>
              {result.facets.brands.map((b) => (
                <option key={b.slug} value={b.slug} className="bg-slate-950">
                  {b.name} ({b.count})
                </option>
              ))}
            </select>
          )}

          <select
            value={pricingPolicy}
            onChange={(e) => {
              setPricingPolicy(
                e.target.value as ProductSearchParams["pricingPolicy"]
              );
              setPage(1);
            }}
            aria-label="Purchase mode facet"
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
          >
            <option value="all" className="bg-slate-950">
              All Purchase Modes
            </option>
            <option value="public_checkout" className="bg-slate-950">
              Direct Online Order
            </option>
            <option value="rfq_only" className="bg-slate-950">
              RFQ / Assisted Sales
            </option>
          </select>

          <select
            value={availability}
            onChange={(e) => {
              setAvailability(
                e.target.value as ProductSearchParams["availability"]
              );
              setPage(1);
            }}
            aria-label="Availability facet"
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
          >
            <option value="all" className="bg-slate-950">
              Any Availability
            </option>
            <option value="in_stock" className="bg-slate-950">
              In Stock
            </option>
            <option value="low_stock" className="bg-slate-950">
              Low Stock
            </option>
            <option value="lead_time_14d" className="bg-slate-950">
              14-Day Lead Time
            </option>
            <option value="made_to_order" className="bg-slate-950">
              Made to Order
            </option>
          </select>

          <button
            type="button"
            onClick={() => {
              setHas3dOnly((prev) => !prev);
              setPage(1);
            }}
            aria-pressed={has3dOnly}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              has3dOnly
                ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            3D Model Available
          </button>

          <button
            type="button"
            onClick={resetAllFilters}
            className="ml-auto text-xs text-slate-400 underline-offset-2 hover:text-cyan-300 hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Results Header & Comparison Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-slate-400">
          Showing {result.items.length} of {result.total} Demo SKUs · Page{" "}
          {result.page} of {result.totalPages}
        </p>

        {compareIds.length > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3 py-1.5 text-xs">
            <GitCompare className="h-3.5 w-3.5 text-cyan-300" />
            <span className="text-cyan-100">
              {compareIds.length} product{compareIds.length > 1 ? "s" : ""} selected
            </span>
            <Link
              href="/compare"
              className="rounded-md bg-cyan-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-cyan-400"
            >
              Compare Now
            </Link>
            <button
              type="button"
              onClick={clearCompare}
              className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Product Grid */}
      {result.items.length === 0 ? (
        <div className="surface-metallic rounded-2xl p-12 text-center">
          <p className="text-base font-semibold text-white">
            No products match your search criteria.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try clearing a facet or searching by a partial SKU/MPN prefix like{" "}
            <span className="font-mono text-cyan-300">BT40</span> or{" "}
            <span className="font-mono text-cyan-300">KRN-INS</span>.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-4 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {result.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {result.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={result.page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <span className="font-mono text-xs text-slate-400">
            {result.page} / {result.totalPages}
          </span>
          <button
            type="button"
            disabled={result.page >= result.totalPages}
            onClick={() => setPage((p) => Math.min(result.totalPages, p + 1))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
