# Deployment, Backup & Rollback Runbook (Phase 10 Readiness)

> **Status:** Prepared for future deployment. Do **not** deploy to production or enable live payments without explicit owner approval.

## 1. Environments
| Environment | Purpose | Live Payments | Database |
| --- | --- | --- | --- |
| Development | Local dev (`npm.cmd run dev`) | `false` | Local / Demo In-Memory |
| Staging | Pre-release QA & Playwright UAT | `false` (Sandbox keys only) | Managed PostgreSQL Staging |
| Production | Live customer commerce | `false` until approved | Managed PostgreSQL HA + PITR |

## 2. Environment Variables
Copy `.env.example` to `.env.local` (or cloud secret manager) and populate:
- `DATABASE_URL`
- `MEILISEARCH_HOST`, `MEILISEARCH_API_KEY`
- `REDIS_URL`
- `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_REGION`, `CDN_BASE_URL`
- `ENABLE_LIVE_PAYMENTS="false"`

## 3. Database Migration & Rollback
```bash
# Validate schema before deploying
npx prisma validate

# Deploy pending non-destructive migrations
npx prisma migrate deploy

# Check health after release
curl -fsS https://<domain>/api/health
```
- Never deploy destructive migrations (`DROP TABLE` / `DROP COLUMN`) without a verified backup snapshot and explicit approval.
- Rollback strategy: redeploy previous immutable container/build tag; restore PostgreSQL point-in-time recovery snapshot if schema migration was impacted.

## 4. Backup & Monitoring
- Automated daily PostgreSQL snapshots + 30-day retention + quarterly restore drills.
- S3 versioning enabled on product datasheets, GLB assets, and RFQ attachments.
- Monitor `/api/health`, 5xx error rates, API p95 latency, search latency, and failed checkout/RFQ webhooks.
