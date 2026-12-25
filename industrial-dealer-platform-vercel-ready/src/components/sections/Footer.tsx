"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand.config";

export function Footer() {
  const [policyModal, setPolicyModal] = useState<"privacy" | "terms" | null>(
    null
  );

  return (
    <footer className="border-t border-slate-800 bg-[#04060b] py-12 text-xs text-slate-400">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="text-sm font-bold tracking-[0.14em] text-white">
            {BRAND_CONFIG.name}
          </p>
          <p className="mt-2 max-w-md leading-relaxed text-slate-400">
            {BRAND_CONFIG.tagline}. Serving precision machine shops, OEMs, and
            industrial procurement teams across India.
          </p>
          <p className="mt-3 font-mono text-[11px] text-slate-500">
            {BRAND_CONFIG.legalEntity} · GSTIN: {BRAND_CONFIG.contact.gstinPlaceholder}
          </p>
        </div>

        <div>
          <p className="font-semibold tracking-wider text-slate-200 uppercase">
            Platform Modules
          </p>
          <ul className="mt-3 space-y-2">
            <li>
              <a href="#categories" className="hover:text-cyan-300">
                Product Categories
              </a>
            </li>
            <li>
              <a href="#brands" className="hover:text-cyan-300">
                International Brands
              </a>
            </li>
            <li>
              <a href="#connectivity" className="hover:text-cyan-300">
                3D Machine-to-Tool Explorer
              </a>
            </li>
            <li>
              <a href="#catalogue" className="hover:text-cyan-300">
                Industrial Catalogue
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-semibold tracking-wider text-slate-200 uppercase">
            Dealer Desk & Legal
          </p>
          <ul className="mt-3 space-y-2">
            <li>{BRAND_CONFIG.contact.salesEmail}</li>
            <li>{BRAND_CONFIG.contact.phone}</li>
            <li>
              <button
                type="button"
                onClick={() => setPolicyModal("privacy")}
                className="hover:text-cyan-300 cursor-pointer"
              >
                {BRAND_CONFIG.legalLinks.privacyLabel}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setPolicyModal("terms")}
                className="hover:text-cyan-300 cursor-pointer"
              >
                {BRAND_CONFIG.legalLinks.termsLabel}
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-slate-900 px-4 pt-6 text-[11px] text-slate-500 sm:px-6">
        <span>
          © {new Date().getFullYear()} {BRAND_CONFIG.name}. All rights reserved.
        </span>
        <span>
          Phase 1 Foundation · Illustrative 3D assets & demo catalog records
        </span>
      </div>

      {policyModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="surface-metallic w-full max-w-lg rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {policyModal === "privacy"
                  ? BRAND_CONFIG.legalLinks.privacyLabel
                  : BRAND_CONFIG.legalLinks.termsLabel}
              </h3>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                aria-label="Close legal dialog"
                className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-300">
              {policyModal === "privacy"
                ? `Placeholder privacy notice for ${BRAND_CONFIG.legalEntity}. Customer company data, GSTIN records, RFQs, and negotiated contract pricing are strictly tenant-isolated and never exposed across customer accounts.`
                : `Placeholder commercial terms for ${BRAND_CONFIG.legalEntity}. All capital machinery sales proceed through formal RFQ review and written quotation acceptance. Tooling compatibility statuses are governed by documented engineering approvals.`}
            </p>
          </div>
        </div>
      )}
    </footer>
  );
}
