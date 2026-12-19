# Validation results — COMBAXX Next.js prototype

Tested on Node.js 24.24.0 / Next.js 16.5.3, 19 Dec 2026.

- Production build: **PASS** (compiled, TypeScript checked, generated static routes and discovered dynamic routes).
- Model tests: **9/9 PASS**.
  - Original V1.1 seed preservation and distinct demo order
  - Complete/uncheck, progress, timestamps, audit
  - Required revision reason, resolution and history
  - N/A reason, denominator adjustment and reopen
  - Multi-unit approval and invalidation
  - All-N/A approval rejection
  - V2 backup round trip and rejection of invalid data
  - Legacy V1.1 backup conversion and exclusion of employee tracking
  - Date-only deadline arithmetic
- Browser smoke test against the production build: **PASS**. Login, dashboard filter, project and department route navigation, completion/undo, revision creation, revision resolution and history, N/A, comments and persistence after refresh, dark mode, activity history and creation of a multi-unit project.
- Checklist responsive smoke test: **PASS** at 160, 240, 320, 390, 768 and 1440 CSS pixels (document scroll-width check and visible checklist heading).

See the optional smoke test and model tests in `tests/`. These are prototype checks, not a full factory production/security acceptance test.
