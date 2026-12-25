"use client";

import React, { useMemo, useState } from "react";
import {
  Box,
  Check,
  FileSpreadsheet,
  Filter,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  DEMO_PRODUCTS,
  PRODUCT_CATEGORIES,
  formatInrCurrency,
} from "@/data/demo-catalog";
import type { CatalogProduct } from "@/types/catalog";
import { IndustrialBadge } from "@/components/ui/IndustrialBadge";

interface FeaturedProductsSectionProps {
  selectedCategorySlug: string;
  onSelectCategorySlug: (slug: string) => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  onAddToCart: (product: CatalogProduct) => void;
  onAddToRfq: (product: CatalogProduct) => void;
}

export function FeaturedProductsSection({
  selectedCategorySlug,
  onSelectCategorySlug,
  searchQuery,
  onSearchQueryChange,
  onAddToCart,
  onAddToRfq,
}: FeaturedProductsSectionProps) {
  const [pricingFilter, setPricingFilter] = useState<"all" | "public_checkout" | "rfq_only">("all");
  const [activeProductModal, setActiveProductModal] = useState<CatalogProduct | null>(null);
  const [recentActionId, setRecentActionId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DEMO_PRODUCTS.filter((p) => {
      const matchesCategory =
        selectedCategorySlug === "all" || p.categorySlug === selectedCategorySlug;
      const matchesPricing =
        pricingFilter === "all" || p.pricingPolicy === pricingFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.mpn.toLowerCase().includes(q) ||
        p.brandName.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q);
      return matchesCategory && matchesPricing && matchesQuery;
    });
  }, [selectedCategorySlug, pricingFilter, searchQuery]);

  const handleTriggerFeedback = (id: string) => {
    setRecentActionId(id);
    setTimeout(() => setRecentActionId((curr) => (curr === id ? null : curr)), 1400);
  };

  return (
    <section
      id="catalogue"
      className="border-y border-slate-800/80 bg-[#080d16]/75 py-16 lg:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <IndustrialBadge tone="blue">
              Featured Industrial Catalogue (Demo Records)
            </IndustrialBadge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Verified Machines, Tooling & Consumables
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-400">
              Direct INR checkout for eligible cutting tools and holders; assisted
              engineering RFQ for capital machines and custom workholding.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-400">
            Showing {filteredProducts.length} of {DEMO_PRODUCTS.length} Demo SKUs
          </span>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="surface-metallic mt-7 flex flex-col gap-3 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-cyan-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="Filter by SKU, MPN, Brand, or Product Name..."
              aria-label="Filter featured products"
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 py-2.5 pr-9 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchQueryChange("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 py-2 text-xs text-slate-300">
              <Filter className="h-3.5 w-3.5 text-cyan-400" />
              <select
                value={selectedCategorySlug}
                onChange={(e) => onSelectCategorySlug(e.target.value)}
                aria-label="Filter by product category"
                className="bg-transparent text-xs font-medium text-white focus:outline-none"
              >
                <option value="all" className="bg-slate-950">
                  All Categories
                </option>
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.slug} className="bg-slate-950">
                    {cat.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 py-2 text-xs text-slate-300">
              <SlidersHorizontal className="h-3.5 w-3.5 text-blue-400" />
              <select
                value={pricingFilter}
                onChange={(e) =>
                  setPricingFilter(
                    e.target.value as "all" | "public_checkout" | "rfq_only"
                  )
                }
                aria-label="Filter by purchase policy"
                className="bg-transparent text-xs font-medium text-white focus:outline-none"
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
            </label>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="surface-metallic mt-8 rounded-2xl p-10 text-center">
            <p className="text-sm font-semibold text-white">
              No demo products matched your active filters.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategorySlug("all");
                onSearchQueryChange("");
                setPricingFilter("all");
              }}
              className="mt-4 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
            >
              Reset Catalogue Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const feedbackActive = recentActionId === product.id;
              return (
                <article
                  key={product.id}
                  className="surface-metallic surface-metallic-hover flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    {/* Top Row */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-[11px] font-semibold text-cyan-400">
                          {product.brandName}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                          SKU: {product.sku} · MPN: {product.mpn}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {product.has3dModel && (
                          <span className="inline-flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                            <Box className="h-3 w-3" />
                            3D
                          </span>
                        )}
                        <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[9px] text-slate-400">
                          DEMO SKU
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-white">
                      {product.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      {product.shortDescription}
                    </p>

                    {/* Specs Mini Table */}
                    <dl className="mt-4 space-y-1.5 rounded-xl border border-slate-800/90 bg-slate-950/75 p-3 text-xs">
                      {product.specifications.slice(0, 3).map((spec) => (
                        <div key={spec.label} className="flex justify-between gap-2">
                          <dt className="text-slate-400">{spec.label}</dt>
                          <dd className="text-right font-medium text-slate-200">
                            {spec.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  {/* Footer Pricing & Actions */}
                  <div className="mt-5 border-t border-slate-800/80 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        {product.publicPriceInr !== null ? (
                          <div>
                            <span className="text-lg font-bold text-white">
                              {formatInrCurrency(product.publicPriceInr)}
                            </span>
                            <span className="ml-1 text-[11px] text-slate-400">
                              excl. GST
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs font-semibold tracking-wide text-blue-300 uppercase">
                            Request Technical Quote
                          </span>
                        )}
                        <p className="mt-0.5 text-[11px] text-emerald-400">
                          {product.availabilityLabel}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveProductModal(product)}
                        className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:border-cyan-500/40 hover:text-white cursor-pointer"
                      >
                        Specs
                      </button>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onAddToRfq(product);
                          handleTriggerFeedback(product.id);
                        }}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-blue-500/40 bg-blue-600/15 px-3 py-2 text-xs font-semibold text-blue-200 transition hover:bg-blue-600/25 cursor-pointer"
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5" />
                        Add to RFQ
                      </button>

                      {product.pricingPolicy === "public_checkout" && (
                        <button
                          type="button"
                          onClick={() => {
                            onAddToCart(product);
                            handleTriggerFeedback(product.id);
                          }}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 cursor-pointer"
                        >
                          {feedbackActive ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Added
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="h-3.5 w-3.5" />
                              Add to Cart
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Specification Quick Modal */}
      {activeProductModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-product-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="surface-metallic w-full max-w-xl rounded-2xl p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-cyan-400">
                  {activeProductModal.brandName} · SKU {activeProductModal.sku}
                </p>
                <h3
                  id="modal-product-title"
                  className="mt-1 text-xl font-bold text-white"
                >
                  {activeProductModal.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveProductModal(null)}
                aria-label="Close specifications modal"
                className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm text-slate-300">
              {activeProductModal.shortDescription}
            </p>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/90 p-4">
              <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Technical Specifications ({activeProductModal.datasheetCode})
              </p>
              <dl className="mt-3 space-y-2 text-sm">
                {activeProductModal.specifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex justify-between gap-4 border-b border-slate-800/60 pb-1.5 last:border-b-0 last:pb-0"
                  >
                    <dt className="text-slate-400">{spec.label}</dt>
                    <dd className="font-medium text-white">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {activeProductModal.applicationTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  onAddToRfq(activeProductModal);
                  setActiveProductModal(null);
                }}
                className="rounded-xl border border-blue-500/40 bg-blue-600/20 px-4 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-600/30 cursor-pointer"
              >
                Add to RFQ Basket
              </button>
              {activeProductModal.pricingPolicy === "public_checkout" && (
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(activeProductModal);
                    setActiveProductModal(null);
                  }}
                  className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
                >
                  Add to Cart
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
