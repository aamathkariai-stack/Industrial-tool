"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Box, FileSpreadsheet, ShieldCheck } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand.config";
import { HeroAmbientCanvas } from "@/components/three/HeroAmbientCanvas";
import { IndustrialBadge } from "@/components/ui/IndustrialBadge";

export function HeroSection() {
  return (
    <section
      id="top"
      className="relative flex min-h-[88vh] items-center overflow-hidden border-b border-slate-800/80"
    >
      {/* CAD Grid & Ambient 3D Spindle Backdrop */}
      <div className="bg-cad-grid pointer-events-none absolute inset-0 opacity-70" />
      <HeroAmbientCanvas />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06090f] via-[#06090f]/88 to-transparent" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="max-w-3xl"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <IndustrialBadge tone="cyan">
              Precision Industrial Digital Platform
            </IndustrialBadge>
            <IndustrialBadge tone="blue">
              Interactive 3D Machine-to-Tool Connectivity
            </IndustrialBadge>
          </div>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
            Powering the Future of{" "}
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-cyan-200 bg-clip-text text-transparent">
              Manufacturing.
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            One authorized Indian engineering dealer representing leading global
            machine-tool and cutting-tool OEMs. Inspect 3D machine subsystems,
            verify approved tooling compatibility, access GST-ready B2B pricing,
            and submit technical RFQs in minutes.
          </p>

          {/* Primary CTAs */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#catalogue"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(37,99,235,0.4)] transition hover:brightness-110"
            >
              Explore Products
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#enquiry"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-900/80 px-6 py-3.5 text-sm font-semibold text-slate-100 backdrop-blur transition hover:border-cyan-400 hover:text-cyan-200"
            >
              <FileSpreadsheet className="h-4 w-4 text-cyan-400" />
              Request a Quote
            </a>
            <a
              href="#connectivity"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-5 py-3.5 text-sm font-medium text-cyan-200 transition hover:bg-cyan-500/20"
            >
              <Box className="h-4 w-4 text-cyan-300" />
              Launch 3D Machine Explorer
            </a>
          </div>

          {/* Dealer Trust Metrics */}
          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: "Authorized OEMs",
                value: BRAND_CONFIG.dealerMetrics.authorizedBrandsCount,
              },
              {
                label: "Target Catalogue",
                value: BRAND_CONFIG.dealerMetrics.skuCapacityTarget,
              },
              {
                label: "India Presence",
                value: BRAND_CONFIG.dealerMetrics.serviceHubsIndia,
              },
              {
                label: "Engineering SLA",
                value: BRAND_CONFIG.dealerMetrics.engineeringResponseSla,
              },
            ].map((metric) => (
              <div
                key={metric.label}
                className="surface-metallic rounded-xl px-4 py-3.5"
              >
                <p className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
                  {metric.label}
                </p>
                <p className="mt-1 text-sm font-bold text-white sm:text-base">
                  {metric.value}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-4 inline-flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Single-dealer accountability · Verified compatibility governance · Phase 1 Demo Dataset
          </p>
        </motion.div>
      </div>
    </section>
  );
}
