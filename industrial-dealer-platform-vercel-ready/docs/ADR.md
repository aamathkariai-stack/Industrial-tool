# Architecture Decision Log (ADR)

## ADR-001: Modular Monolithic Architecture Initially
- **Date:** 2026-12-16
- **Status:** Accepted
- **Context:** Target catalogue is 500–2,000 SKUs for a single authorized industrial dealer operating initially in India.
- **Decision:** Start with a modular monolith: Next.js App Router frontend + BFF/API layer, transitioning domain APIs cleanly into a modular NestJS TypeScript backend sharing PostgreSQL, Redis, and Meilisearch without premature microservices.
- **Consequences:** Faster delivery, transactional integrity across pricing/orders/compatibility, simpler CI/CD and observability.

## ADR-002: Configurable Temporary Brand Identity Isolated from Business Logic
- **Date:** 2026-12-16
- **Status:** Accepted
- **Context:** Brand name is not yet finalized.
- **Decision:** Centralize all brand copy, legal entity metadata, GST/support details, and visual identity tokens in `src/config/brand.config.ts` and CSS custom properties (`src/app/globals.css`). Temporary placeholder name: **VECTRA INDUSTRIAL** (marked clearly as configurable placeholder).
- **Consequences:** Zero refactoring required when final legal brand identity is approved.

## ADR-003: Illustrative Procedural Three.js CNC Assembly for Phase 1
- **Date:** 2026-12-16
- **Status:** Accepted
- **Context:** No CAD files or Blender GLB assets exist yet, and Blender is not installed in the current environment.
- **Decision:** Build an interactive, geometry-composed Three.js / React Three Fiber 5-axis CNC Machining Center (`IllustrativeCncMachine`) with real clickable 3D component hotspots (`spindle-bt40`, `turret-atc`, `rotary-table`, `coolant-nozzle`, `workholding-vise`), ErrorBoundary + WebGL detection static fallback, and explicit "ILLUSTRATIVE 3D MODEL" labeling. Prepare GLB loader slots for Phase 3.
- **Consequences:** Delivers genuine interactive 3D connectivity in Phase 1 without inventing engineering dimensions or blocking on CAD assets.

## ADR-004: Strict Compatibility Status Governance
- **Date:** 2026-12-16
- **Status:** Accepted
- **Context:** Machine-to-tool compatibility errors can damage expensive CNC spindles or cause shop-floor safety hazards.
- **Decision:** Every compatibility record enforces one of four explicit statuses (`confirmed_compatible`, `conditional`, `incompatible`, `unknown`) plus reviewer, approval date, version, and technical conditions. Phase 1 demo records are explicitly tagged `isDemoData: true` and `illustrativeDemo: true`.
- **Consequences:** Clear audit trail and strict separation between demo data and verified engineering approvals.

## ADR-005: Decimal-Safe Monetary Representation & Server-Side Pricing
- **Date:** 2026-12-16
- **Status:** Accepted
- **Context:** B2B contract/group/promo/public pricing precedence and Indian GST invoicing require exact arithmetic and strict tenant isolation.
- **Decision:** Use integer minor units (paise) / `NUMERIC(14,2)` in PostgreSQL and resolve all pricing strictly server-side in later phases (Phase 6), with no client-trusted price overrides.
