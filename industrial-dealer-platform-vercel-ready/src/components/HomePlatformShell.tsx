"use client";

import React, { useState } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { HeroSection } from "@/components/sections/HeroSection";
import { CategoriesAndBrandsSection } from "@/components/sections/CategoriesAndBrandsSection";
import { MachineConnectivitySection } from "@/components/sections/MachineConnectivitySection";
import { FeaturedProductsSection } from "@/components/sections/FeaturedProductsSection";
import { IndustriesResourcesEnquiry } from "@/components/sections/IndustriesResourcesEnquiry";
import { Footer } from "@/components/sections/Footer";

export function HomePlatformShell() {
  const [selectedCategorySlug, setSelectedCategorySlug] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { addToCart, addToRfq } = useWorkspace();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        <HeroSection />
        <CategoriesAndBrandsSection
          selectedCategorySlug={selectedCategorySlug}
          onSelectCategory={setSelectedCategorySlug}
        />
        <MachineConnectivitySection
          onAddToCart={addToCart}
          onAddToRfq={addToRfq}
        />
        <FeaturedProductsSection
          selectedCategorySlug={selectedCategorySlug}
          onSelectCategorySlug={setSelectedCategorySlug}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          onAddToCart={addToCart}
          onAddToRfq={addToRfq}
        />
        <IndustriesResourcesEnquiry />
      </main>

      <Footer />
    </div>
  );
}
