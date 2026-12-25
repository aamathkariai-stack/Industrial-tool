export type CompatibilityStatus =
  | "confirmed_compatible"
  | "conditional"
  | "incompatible"
  | "unknown";

export type PricingPolicy = "public_checkout" | "rfq_only" | "contract_quote";

export type AvailabilityStatus = "in_stock" | "low_stock" | "made_to_order" | "lead_time_14d";

export interface ProductCategory {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  skuCountDemo: number;
  iconKey:
    | "cnc"
    | "cutting"
    | "milling"
    | "turning"
    | "drilling"
    | "inserts"
    | "holders"
    | "collets"
    | "accessories"
    | "consumables"
    | "spares";
  purchaseMode: "RFQ / Assisted" | "Direct + RFQ";
}

export interface PartnerBrand {
  id: string;
  slug: string;
  name: string;
  country: string;
  specialty: string;
  authorizedSince: string;
  badgeText: string;
  isDemoData: true;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface CatalogProduct {
  id: string;
  slug: string;
  sku: string;
  mpn: string;
  name: string;
  brandId: string;
  brandSlug: string;
  brandName: string;
  categorySlug: string;
  categoryName: string;
  shortDescription: string;
  longDescription?: string;
  hsnCode?: string;
  gstRatePercent?: number;
  specifications: ProductSpecification[];
  pricingPolicy: PricingPolicy;
  publicPriceInr: number | null;
  availabilityStatus: AvailabilityStatus;
  availabilityLabel: string;
  has3dModel: boolean;
  datasheetCode: string;
  manualCode?: string;
  applicationTags: string[];
  relatedProductIds?: string[];
  featured: boolean;
  isDemoData: true;
}

export interface MachineComponentHotspot {
  componentId: string;
  machineId: string;
  label: string;
  subsystem: string;
  interfaceStandard: string;
  summary: string;
  position3D: [number, number, number];
  calloutOffset: [number, number, number];
  keyParameters: ProductSpecification[];
  isIllustrativeModel: true;
}

export interface MachineModel {
  id: string;
  code: string;
  name: string;
  brandName: string;
  configuration: string;
  axes: string;
  maxSpindleRpm: string;
  illustrativeNotice: string;
  isIllustrativeModel: true;
  isDemoData: true;
  components: MachineComponentHotspot[];
}

export interface CompatibilityRecord {
  id: string;
  machineId: string;
  machineConfiguration: string;
  componentId: string;
  productId: string;
  status: CompatibilityStatus;
  technicalConditions: string;
  evidenceReference: string;
  reviewer: string;
  approvalDate: string;
  version: string;
  effectiveDate: string;
  isDemoData: true;
}

export interface ApplicationIndustry {
  id: string;
  name: string;
  segmentCode: string;
  summary: string;
  typicalComponents: string[];
  recommendedCategories: string[];
}

export interface TechnicalResource {
  id: string;
  title: string;
  documentType: "Datasheet" | "Compatibility Matrix" | "Application Guide" | "Maintenance Manual";
  version: string;
  fileFormat: string;
  fileSize: string;
  brandName: string;
  isDemoData: true;
}
