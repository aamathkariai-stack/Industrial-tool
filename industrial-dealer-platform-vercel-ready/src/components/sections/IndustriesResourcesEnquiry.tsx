"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Download,
  Factory,
  FileText,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand.config";
import {
  APPLICATION_INDUSTRIES,
  ENGINEERING_CAPABILITIES,
  TECHNICAL_RESOURCES,
} from "@/data/demo-catalog";
import type { TechnicalResource } from "@/types/catalog";
import { IndustrialBadge } from "@/components/ui/IndustrialBadge";

export function IndustriesResourcesEnquiry() {
  const [previewResource, setPreviewResource] = useState<TechnicalResource | null>(
    null
  );

  // Quick Enquiry Form State
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [gstin, setGstin] = useState("");
  const [segment, setSegment] = useState("Automotive OEM / Tier-1");
  const [requirement, setRequirement] = useState("");
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactName.trim() || !email.trim() || !requirement.trim()) {
      setFormError(
        "Please complete Company Name, Contact Name, Work Email, and Technical Requirement."
      );
      return;
    }
    setFormError(null);
    const refId = `ENQ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(refId);
  };

  return (
    <>
      {/* SECTION 10: Application Industries */}
      <section
        id="industries"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20"
      >
        <IndustrialBadge tone="cyan">Application Engineering</IndustrialBadge>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Industries & Manufacturing Segments Served
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">
          Tailored spindle-to-tool packages for India’s precision manufacturing sectors.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {APPLICATION_INDUSTRIES.map((industry) => (
            <div
              key={industry.id}
              className="surface-metallic surface-metallic-hover rounded-2xl p-5"
            >
              <div className="flex items-center justify-between">
                <Factory className="h-5 w-5 text-cyan-400" />
                <span className="font-mono text-[10px] text-slate-500">
                  {industry.segmentCode}
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-white">
                {industry.name}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                {industry.summary}
              </p>
              <div className="mt-4 border-t border-slate-800/80 pt-3">
                <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                  Typical Parts
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {industry.typicalComponents.map((part) => (
                    <span
                      key={part}
                      className="rounded border border-slate-800 bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300"
                    >
                      {part}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 11: Engineering Capabilities & Dealer Strengths */}
      <section className="border-y border-slate-800/80 bg-[#080d16]/85 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <IndustrialBadge tone="blue">Why {BRAND_CONFIG.shortName}</IndustrialBadge>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Engineering Capabilities & Single-Dealer Assurance
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              Not an Open Marketplace · Direct Technical Ownership
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {ENGINEERING_CAPABILITIES.map((cap) => (
              <div key={cap.code} className="surface-metallic rounded-2xl p-5">
                <span className="font-mono text-xs font-bold text-cyan-400">
                  {cap.code}
                </span>
                <h3 className="mt-2 text-base font-bold text-white">
                  {cap.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {cap.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 12: Resources & Technical Downloads */}
      <section
        id="resources"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20"
      >
        <IndustrialBadge tone="cyan">Engineering Library</IndustrialBadge>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Resources & Technical Downloads
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">
          Verified spindle compatibility matrices, cutting parameter charts, and
          installation guides (Phase 1 demo previews).
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {TECHNICAL_RESOURCES.map((doc) => (
            <div
              key={doc.id}
              className="surface-metallic flex items-center justify-between gap-4 rounded-xl p-4"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-300">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-mono text-[10px] text-cyan-400 uppercase">
                    {doc.documentType} · {doc.brandName} · {doc.version}
                  </p>
                  <h3 className="mt-0.5 text-sm font-semibold text-white">
                    {doc.title}
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {doc.fileFormat} · {doc.fileSize} (Demo Document)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewResource(doc)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-400 hover:text-cyan-200 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-cyan-400" />
                Preview
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 13: Customer Enquiry & Technical RFQ Desk */}
      <section
        id="enquiry"
        className="border-t border-slate-800/80 bg-[#070b14] py-16 lg:py-22"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <IndustrialBadge tone="blue">Industrial Sales & Applications Desk</IndustrialBadge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Submit a Technical Enquiry or Capital RFQ
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Need a machine-to-tooling turnkey package, custom spindle clamping
              audit, or negotiated contract pricing for your plant in India? Our
              application engineers respond within 4 business hours.
            </p>

            <div className="surface-metallic mt-6 space-y-3 rounded-2xl p-5 text-xs">
              <div>
                <p className="text-slate-400">India Headquarters</p>
                <p className="mt-0.5 font-medium text-white">
                  {BRAND_CONFIG.contact.headquarters}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Applications & Sales Email</p>
                <p className="mt-0.5 font-mono text-cyan-300">
                  {BRAND_CONFIG.contact.salesEmail}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Direct Engineering Helpline</p>
                <p className="mt-0.5 font-mono text-white">
                  {BRAND_CONFIG.contact.phone} · Toll-Free {BRAND_CONFIG.contact.tollFreeIndia}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="surface-metallic rounded-2xl p-6">
              {submittedRef ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                  <h3 className="mt-3 text-xl font-bold text-white">
                    Enquiry Logged (Phase 1 Local Preview)
                  </h3>
                  <p className="mt-2 text-sm text-slate-300">
                    Reference ID:{" "}
                    <span className="font-mono font-bold text-cyan-300">
                      {submittedRef}
                    </span>
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-xs text-slate-400">
                    Thank you, {contactName} ({companyName}). In Phase 5, this
                    enquiry will persist directly into PostgreSQL and route to your
                    assigned regional sales engineer.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRef(null);
                      setRequirement("");
                    }}
                    className="mt-6 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-5 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Company Name *
                      </label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Bharat Precision Forge Pvt. Ltd."
                        className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Contact Person *
                      </label>
                      <input
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Name & Designation"
                        className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Work Email *
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="procurement@company.in"
                        className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        GSTIN (Optional)
                      </label>
                      <input
                        type="text"
                        value={gstin}
                        onChange={(e) => setGstin(e.target.value.toUpperCase())}
                        placeholder="27AAAAA0000A1Z5"
                        className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Industry Segment
                      </label>
                      <select
                        value={segment}
                        onChange={(e) => setSegment(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                      >
                        <option>Automotive OEM / Tier-1</option>
                        <option>Aerospace & Defense</option>
                        <option>Die & Mould</option>
                        <option>MSME / CNC Job Shop</option>
                        <option>General Engineering</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Machine / Tooling Requirement & Spindle Interface *
                    </label>
                    <textarea
                      rows={3}
                      value={requirement}
                      onChange={(e) => setRequirement(e.target.value)}
                      placeholder="Specify machine model, taper (BT40/HSK-A63), material to machine, or SKUs needed..."
                      className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                      {formError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="text-[11px] text-slate-500">
                      Phase 1 UI validation · Server persistence wired in Phase 5
                    </span>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3 text-xs font-semibold text-white shadow-lg transition hover:brightness-110 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Submit Technical Enquiry
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Resource Preview Modal */}
      {previewResource && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="surface-metallic w-full max-w-lg rounded-2xl p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] text-cyan-400">
                  {previewResource.documentType} · {previewResource.version}
                </p>
                <h3 className="mt-1 text-lg font-bold text-white">
                  {previewResource.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewResource(null)}
                aria-label="Close document preview"
                className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-300">
              In Phase 2 & Phase 3, technical datasheets, OEM manuals, and
              signed compatibility PDFs will stream directly from S3-compatible
              object storage behind CDN signed URLs.
            </p>
            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-400">
              Brand: {previewResource.brandName} · Format: {previewResource.fileFormat} ({previewResource.fileSize})
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewResource(null)}
                className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
