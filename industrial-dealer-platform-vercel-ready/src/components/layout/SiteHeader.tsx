"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileSpreadsheet,
  GitCompare,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand.config";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { cn } from "@/lib/cn";

const NAV_LINKS = [
  { label: "Catalogue", href: "/products" },
  { label: "Brands", href: "/brands" },
  { label: "Compatibility", href: "/compatibility" },
  { label: "Portal", href: "/portal" },
  { label: "Admin", href: "/admin" },
  { label: "Compare", href: "/compare" },
];

export function SiteHeader() {
  const router = useRouter();
  const { cartCount, rfqCount, compareIds, openDrawer } = useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#06090f]/90 backdrop-blur-xl">
      <div className="border-b border-slate-800/70 bg-slate-950/90 px-4 py-1.5 text-[11px] text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-cyan-300">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              Single Authorized Multi-Brand Dealer · India
            </span>
            <span className="hidden text-slate-600 sm:inline">|</span>
            <span className="hidden sm:inline">
              {BRAND_CONFIG.contact.workingHours}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden font-mono text-slate-400 md:inline">
              Eng. Desk: {BRAND_CONFIG.contact.tollFreeIndia}
            </span>
            {BRAND_CONFIG.isTemporaryPlaceholder && (
              <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                Configurable Brand Placeholder
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-400/40 bg-gradient-to-br from-blue-600/30 to-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.2)]">
            <span className="font-mono text-sm font-bold tracking-tighter text-cyan-300">
              KP
            </span>
          </div>
          <div>
            <span className="text-sm font-bold tracking-[0.14em] text-white sm:text-base">
              {BRAND_CONFIG.name}
            </span>
            <p className="hidden text-[10px] tracking-wider text-slate-400 uppercase sm:block">
              Machine Tools & Verified Tooling Systems
            </p>
          </div>
        </Link>

        <nav
          aria-label="Main Navigation"
          className="hidden items-center gap-5 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wide text-slate-300 transition hover:text-cyan-300"
            >
              <span>{item.label}</span>
              {item.href === "/compare" && compareIds.length > 0 && (
                <span className="rounded bg-cyan-500/25 px-1.5 py-0.5 font-mono text-[10px] text-cyan-200">
                  {compareIds.length}
                </span>
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search SKU or product"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-2 text-xs font-medium text-slate-300 transition hover:border-cyan-500/40 hover:text-white cursor-pointer"
          >
            <Search className="h-4 w-4 text-cyan-400" />
            <span className="hidden xl:inline">SKU Lookup</span>
          </button>

          <Link
            href="/compare"
            aria-label="Compare products"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-2 text-xs font-medium text-slate-300 transition hover:border-cyan-500/40 hover:text-white lg:hidden"
          >
            <GitCompare className="h-4 w-4 text-cyan-400" />
            <span className="font-mono text-[10px]">{compareIds.length}</span>
          </Link>

          <button
            type="button"
            onClick={() => openDrawer("rfq")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-600/15 px-3 py-2 text-xs font-semibold text-blue-200 transition hover:bg-blue-600/25 cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-blue-400" />
            <span className="hidden sm:inline">RFQ Basket</span>
            <span className="rounded bg-blue-500/30 px-1.5 py-0.5 font-mono text-[10px] text-white">
              {rfqCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => openDrawer("cart")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25 cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4 text-cyan-300" />
            <span className="hidden sm:inline">Cart</span>
            <span className="rounded bg-cyan-500/30 px-1.5 py-0.5 font-mono text-[10px] text-white">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 lg:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-slate-800 bg-slate-950/95 px-4 py-3">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-3xl items-center gap-2"
          >
            <Search className="h-4 w-4 shrink-0 text-cyan-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search SKU (e.g. KRN-HLD-BT40H12), MPN, brand, or cutter type..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      <div
        className={cn(
          "overflow-hidden border-t border-slate-800 bg-slate-950 transition-all lg:hidden",
          mobileOpen ? "max-h-96 py-3" : "max-h-0 border-t-0 py-0"
        )}
      >
        <nav className="flex flex-col gap-1 px-4">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-900 hover:text-cyan-300"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
