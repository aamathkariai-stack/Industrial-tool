/**
 * Configurable Brand Identity Configuration
 * -----------------------------------------
 * Separated from application and business logic so the temporary dealer
 * brand name, legal details, and contact endpoints can be swapped without
 * modifying components or domain workflows.
 */

export interface BrandConfig {
  isTemporaryPlaceholder: boolean;
  name: string;
  shortName: string;
  legalEntity: string;
  tagline: string;
  primaryMarket: string;
  currency: {
    code: "INR";
    symbol: "₹";
    locale: "en-IN";
  };
  contact: {
    salesEmail: string;
    engineeringDeskEmail: string;
    phone: string;
    tollFreeIndia: string;
    headquarters: string;
    gstinPlaceholder: string;
    workingHours: string;
  };
  dealerMetrics: {
    authorizedBrandsCount: string;
    skuCapacityTarget: string;
    serviceHubsIndia: string;
    engineeringResponseSla: string;
  };
  legalLinks: {
    privacyLabel: string;
    termsLabel: string;
  };
}

export const BRAND_CONFIG: BrandConfig = {
  isTemporaryPlaceholder: true,
  name: "KRONOS PRECISION",
  shortName: "KRONOS",
  legalEntity: "Kronos Precision Industrial Systems Pvt. Ltd. (Configurable Brand Placeholder)",
  tagline: "Authorized Multi-Brand Machine Tool & Cutting Tool Engineering Partner",
  primaryMarket: "India (Pan-India Industrial Hubs — Global Expansion Ready)",
  currency: {
    code: "INR",
    symbol: "₹",
    locale: "en-IN",
  },
  contact: {
    salesEmail: "sales@kronos-industrial.example",
    engineeringDeskEmail: "applications@kronos-industrial.example",
    phone: "+91 (020) 6740-8800",
    tollFreeIndia: "1800-209-4480",
    headquarters: "Chakan MIDC Phase II, Pune 410501, Maharashtra, India",
    gstinPlaceholder: "27AABCK0000A1Z5 (Illustrative)",
    workingHours: "Mon–Sat · 08:30 – 19:00 IST",
  },
  dealerMetrics: {
    authorizedBrandsCount: "14+ Global OEMs",
    skuCapacityTarget: "2,000+ Engineered SKUs",
    serviceHubsIndia: "6 Application Centers",
    engineeringResponseSla: "< 4 Hr Technical Review",
  },
  legalLinks: {
    privacyLabel: "Privacy Policy",
    termsLabel: "Terms & Conditions",
  },
};
