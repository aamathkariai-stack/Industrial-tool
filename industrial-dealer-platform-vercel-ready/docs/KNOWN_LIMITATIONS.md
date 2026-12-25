# Known Limitations & Environment Notes

1. **Local Environment Tools Missing:** `git`, `docker`, `blender`, and local `postgresql` are not installed on the current host machine. Phase 1 uses local TypeScript demo data (`isDemoData: true`) and procedural Three.js geometry until Docker/PostgreSQL and Blender are provisioned.
2. **Illustrative 3D Models:** Current 3D CNC machining center and cutting-tool previews are procedural Three.js illustrative assemblies, not manufacturer CAD models. All dimensions and compatibility records in Phase 1 are clearly labeled as illustrative demo records.
3. **PowerShell Script Execution Policy:** `npm.ps1` is blocked by Windows PowerShell execution policy; commands must invoke `npm.cmd` and `npx.cmd`.
4. **Backend Persistence & Live Payments:** Database persistence (PostgreSQL), Meilisearch indexing, authentication, server-side pricing precedence, and tokenized payment gateway integration are scheduled for Phases 2–6. Live payments remain disabled until explicit owner approval.
5. **Sub-pages Linked from Homepage:** Phase 1 delivers the full interactive responsive homepage, quick RFQ drawer, cart/RFQ basket state, and component-compatibility explorer; dedicated multi-page routes (`/products`, `/brands/[slug]`, `/portal`, `/admin`) will be implemented in Phases 2, 5, and 7.
