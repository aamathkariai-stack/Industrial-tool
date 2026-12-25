import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Box,
  CheckCircle2,
  FileText,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { formatInrCurrency } from "@/data/demo-catalog";
import { getAssetManifestForProduct } from "@/lib/asset-manifest";
import {
  getCompatibilityForProduct,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/catalog-service";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/sections/Footer";
import { IndustrialBadge } from "@/components/ui/IndustrialBadge";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductDetailActions } from "@/components/catalog/ProductDetailActions";
import { ProductTool3DPreview } from "@/components/three/ProductTool3DPreview";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = getRelatedProducts(product);
  const compatibilityEntries = getCompatibilityForProduct(product.id);
  const assetManifest = getAssetManifestForProduct(product.id);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-400"
        >
          <Link href="/" className="hover:text-cyan-300">
            Home
          </Link>
          <span>/</span>
          <Link href="/products" className="hover:text-cyan-300">
            Catalogue
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${product.categorySlug}`}
            className="hover:text-cyan-300"
          >
            {product.categoryName}
          </Link>
          <span>/</span>
          <span className="font-mono text-slate-200">{product.sku}</span>
        </nav>

        {/* Main PDP Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Technical Visual / Interactive 3D Preview & Specs */}
          <div className="space-y-6 lg:col-span-7">
            {assetManifest &&
            assetManifest.targetType === "product" ? (
              <ProductTool3DPreview
                manifest={assetManifest}
                title={product.name}
                sku={product.sku}
              />
            ) : (
              <div className="surface-metallic bg-cad-grid relative flex min-h-[280px] flex-col items-center justify-center rounded-2xl p-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-300">
                  <Box className="h-8 w-8" />
                </div>
                <p className="mt-4 font-mono text-xs tracking-wider text-cyan-400 uppercase">
                  {product.has3dModel
                    ? "Interactive 5-Axis CNC Assembly Ready"
                    : "Technical Image Placeholder (Demo SKU)"}
                </p>
                <p className="mt-1 max-w-md text-xs text-slate-400">
                  SKU <span className="font-mono text-slate-200">{product.sku}</span>{" "}
                  · MPN <span className="font-mono text-slate-200">{product.mpn}</span>
                </p>
                {product.has3dModel && (
                  <Link
                    href="/#connectivity"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                  >
                    Open Interactive 3D Machine Explorer →
                  </Link>
                )}
              </div>
            )}

            {/* Full Technical Specifications */}
            <section className="surface-metallic rounded-2xl p-6">
              <h2 className="text-sm font-bold tracking-wider text-white uppercase">
                Technical Specifications
              </h2>
              <dl className="mt-4 divide-y divide-slate-800/80 text-sm">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-400">SKU</dt>
                  <dd className="font-mono font-medium text-white">
                    {product.sku}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-400">Manufacturer Part No.</dt>
                  <dd className="font-mono font-medium text-white">
                    {product.mpn}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-400">HSN Code / GST Rate</dt>
                  <dd className="font-mono text-slate-200">
                    {product.hsnCode ?? "TBD"} · {product.gstRatePercent ?? 18}%
                  </dd>
                </div>
                {product.specifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex justify-between gap-4 py-2.5"
                  >
                    <dt className="text-slate-400">{spec.label}</dt>
                    <dd className="text-right font-medium text-white">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Compatible Machines & Components */}
            <section className="surface-metallic rounded-2xl p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold tracking-wider text-white uppercase">
                  Compatible Machines & Subsystems ({compatibilityEntries.length})
                </h2>
                <span className="font-mono text-[10px] text-amber-300">
                  DEMO GOVERNANCE RECORDS
                </span>
              </div>

              {compatibilityEntries.length === 0 ? (
                <p className="mt-3 text-xs text-slate-400">
                  No verified compatibility mappings logged yet for this SKU in
                  the demo dataset. Submit an RFQ for applications engineering
                  verification.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {compatibilityEntries.map((entry) => (
                    <div
                      key={entry.record.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/80 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-mono text-[10px] text-cyan-400">
                            {entry.machineCode} · {entry.record.componentId}
                          </p>
                          <p className="text-sm font-semibold text-white">
                            {entry.componentLabel} — {entry.interfaceStandard}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${entry.badgeClass}`}
                        >
                          {entry.statusLabel}
                        </span>
                      </div>
                      <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-300">
                        {entry.record.status === "confirmed_compatible" ? (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        ) : (
                          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                        )}
                        <span>{entry.record.technicalConditions}</span>
                      </p>
                      <p className="mt-2 font-mono text-[10px] text-slate-500">
                        Reviewer: {entry.record.reviewer} · {entry.record.version} (
                        {entry.record.approvalDate}) · Ref:{" "}
                        {entry.record.evidenceReference}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right: Commercial Summary & Actions */}
          <div className="space-y-6 lg:col-span-5">
            <div className="surface-metallic sticky top-28 rounded-2xl p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/brands/${product.brandSlug}`}>
                  <IndustrialBadge tone="cyan">{product.brandName}</IndustrialBadge>
                </Link>
                <IndustrialBadge tone="slate">Demo Record</IndustrialBadge>
              </div>

              <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">
                {product.name}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {product.longDescription ?? product.shortDescription}
              </p>

              {/* Pricing Block */}
              <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/85 p-4">
                <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Pricing Policy:{" "}
                  {product.pricingPolicy === "public_checkout"
                    ? "Public Online Price"
                    : "Assisted Sales / RFQ"}
                </p>
                {product.publicPriceInr !== null ? (
                  <p className="mt-1 text-3xl font-bold text-white">
                    {formatInrCurrency(product.publicPriceInr)}
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      excl. {product.gstRatePercent ?? 18}% GST
                    </span>
                  </p>
                ) : (
                  <p className="mt-1 text-lg font-bold text-blue-300">
                    Request Engineering Quotation
                  </p>
                )}
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-400">
                  <ShieldCheck className="h-4 w-4" />
                  {product.availabilityLabel}
                </p>
                <p className="mt-2 text-[11px] text-slate-500">
                  Customer contract & group pricing precedence resolved strictly
                  server-side in Phase 6.
                </p>
              </div>

              <div className="mt-6">
                <ProductDetailActions product={product} />
              </div>

              {/* Technical Documents */}
              <div className="mt-6 border-t border-slate-800/80 pt-5">
                <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Datasheets & Technical Documents
                </p>
                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/75 px-3 py-2">
                    <span className="inline-flex items-center gap-2 text-slate-200">
                      <FileText className="h-3.5 w-3.5 text-cyan-400" />
                      Datasheet ({product.datasheetCode})
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      S3 Phase 3
                    </span>
                  </div>
                  {product.manualCode && (
                    <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/75 px-3 py-2">
                      <span className="inline-flex items-center gap-2 text-slate-200">
                        <FileText className="h-3.5 w-3.5 text-blue-400" />
                        Technical Manual ({product.manualCode})
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">
                        S3 Phase 3
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Application Tags */}
              <div className="mt-5 flex flex-wrap gap-1.5">
                {product.applicationTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-14 border-t border-slate-800/80 pt-10">
            <h2 className="text-xl font-bold text-white">
              Related Industrial Products
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
