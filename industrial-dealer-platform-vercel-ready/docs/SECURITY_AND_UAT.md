# Security Hardening & UAT Checklist (Phase 9)

## 1. Security Controls Implemented
- [x] `poweredByHeader: false` and HTTP security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`) configured in `next.config.ts`.
- [x] Strict Zod validation on all REST API inputs (`/api/products`, `/api/compatibility/review`, `/api/rfqs`, `/api/rfqs/[id]/transition`, `/api/pricing/resolve`, `/api/checkout/preview`, `/api/assistant`).
- [x] Tenant-level isolation guards enforced in both `pricing-engine.ts` and `rfq-workflow.ts` (`TENANT_ACCESS_DENIED`).
- [x] Compatibility governance guard blocks AI assistants from approving `confirmed_compatible` or `conditional` (`AI_APPROVAL_FORBIDDEN`).
- [x] Server-side pricing precedence (`Contract → Customer Group → Approved Promotion → Public`) ignores client-submitted prices.
- [x] Payment card data / CVV never collected or stored; live payments strictly disabled (`ENABLE_LIVE_PAYMENTS=false`).
- [x] No production credentials committed (`.env.example` template only).

## 2. Pre-Production Security Tasks (Before Phase 10 Go-Live)
- [ ] Connect real auth provider (NextAuth/JWT/SSO) with password hashing (`argon2`), CSRF protection, and session rotation.
- [ ] Enforce RBAC middleware on `/admin`, `/compatibility` review actions, and `/api/rfqs` transitions backed by PostgreSQL.
- [ ] Add Redis-backed rate limiting on auth, RFQ submission, search, and `/api/assistant`.
- [ ] Add S3 virus/MIME scanning for customer RFQ CAD/PDF uploads.
- [ ] Run Playwright E2E suite against staging environment with live PostgreSQL & Meilisearch.

## 3. UAT Acceptance Scenarios
1. **Homepage & 3D Explorer:** Navigate `/`, orbit illustrative 5-axis CNC viewer, toggle exploded view, click hotspots, verify compatible tooling updates.
2. **Catalogue & PDP:** Filter `/products` by category/brand/3D availability, open `/products/bt40-hydraulic-expansion-chuck-12mm`, test wireframe/spin 3D tool preview, add to Compare.
3. **Compatibility Governance:** Open `/compatibility`, confirm `incompatible` / `unknown` records are hidden in Customer Matrix, switch to Review Console and confirm AI Assistant is blocked from approval (`403`).
4. **Customer Portal & RFQ:** Open `/portal`, switch between Bharat Precision Forge and Apex Aero, confirm tenant isolation, step a draft RFQ through quotation revision and order conversion.
5. **Pricing & GST Checkout:** Open `/checkout` with items in cart, compare Public vs Bharat Forge contract price vs Apex Aero group price, confirm Maharashtra (`27`) splits CGST/SGST and Karnataka (`29`) applies IGST.
6. **Admin CSV Validator:** Open `/admin` → Bulk CSV Import Validator, verify duplicate SKU detection on `KRN-HLD-BT40H12`.
7. **Grounded AI Assistant:** Open `/assistant`, verify citations on BT40 queries, verify refusal on contract price / AI-approval queries, verify RFQ suggestion on unknown SKUs.
