# Implementation Checklist

## Phases 0–5 (Completed)
- [x] Environment inspection, scaffold, governance docs, configurable brand identity
- [x] 14-section responsive homepage with interactive procedural 3D CNC viewer + static fallback
- [x] Normalized PostgreSQL Prisma schema (`prisma/schema.prisma`), `.env.example`, `catalog-service.ts`, REST APIs
- [x] Multi-page catalogue: `/products`, `/products/[slug]`, `/brands`, `/brands/[slug]`, `/categories/[slug]`, `/compare`
- [x] AI-assisted 3D asset pipeline (`assets-pipeline/`), manifest registry, `GlbModelViewer`, and `ProductTool3DPreview` on PDPs
- [x] Compatibility governance engine, AI-approval block, `/compatibility` matrix & Engineering Review Console
- [x] Tenant-isolated B2B Customer Portal (`/portal`), GSTIN validation, RBAC roles, RFQ state machine & REST APIs

## Phase 6: Pricing, Cart, Checkout & Payment Placeholder (Completed)
- [x] Server-side pricing engine (`src/lib/pricing-engine.ts`) using decimal-safe integer paise
- [x] Strict precedence: `Contract → Customer Group → Approved Promotion → Public`
- [x] Unapproved promotions ignored; other companies' contract prices never leaked
- [x] Capital equipment (`rfq_only`) blocked from automatic checkout
- [x] Intra-state CGST+SGST vs Inter-state IGST calculation
- [x] REST APIs: `GET /api/pricing/resolve`, `POST /api/checkout/preview`
- [x] Interactive `/checkout` preview page linked from `WorkspaceDrawer.tsx`
- [x] Hosted tokenized payment placeholder with live payments strictly disabled
- [x] Unit tests (`src/lib/pricing-engine.test.ts`)
- [x] Verification: `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test`, `npm.cmd run build`
