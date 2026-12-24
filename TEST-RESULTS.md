# COMBAXX V2 beta — verification

24 December 2026. Node.js 24.24.0 / Next.js 16.5.3.

- `npm test`: **11/11 passed**, including original production model, backup migration, raw-material message parsing, partial/full receipt history and negative-stock rejection.
- `npm run build`: **passed** in standard Next.js deployment mode.
- `npm run typecheck`: **passed**.
- Production-server HTTP smoke checks: home, raw materials, inventory, project details, checklist, legacy project/department routes and optimized rack asset: **passed**.
- Browser testing of the preceding demo on 23 December verified dashboard, revised order view, sample WhatsApp request, individual/full receipt and dark mode. The optional browser script was adjusted for the updated UI but was not rerun for this GitHub export.

These checks do not establish secure authentication, concurrent updates, or readiness for real factory data. All persisted data remains local to each browser.
