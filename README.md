# COMBAXX Factory OS — Next.js prototype

An editable Next.js App Router / React / TypeScript conversion of the saved COMBAXX V1.1 HTML demo, aligned with the later charcoal, muted sage and warm-neutral design direction. It preserves the original 12 project records and department checklist definitions. A separately labelled **Chest Press demo order (DEMO-01)** contains illustrative task progress so the paint and fabrication flows can be tested immediately. Original reported progress is displayed separately from calculated checklist progress.

## Run the project

Requirements: Node.js 20.9+ (Node 24 recommended) and npm.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Select a demonstration account and enter PIN **1234**.

For a production-mode build:

```bash
npm run build
npm start
```

Run checks:

```bash
npm run typecheck
npm test
```

## Main workflow

1. Overview: separate status cards and deadline alerts. Click a metric to filter the orders.
2. Production: search/filter the existing orders or create a new project.
3. Chest Press (demo): select a department and, for multi-unit projects, an individual unit.
4. Open Paint & finishing, tap a task circle to complete/uncheck it, open the revision action (circular arrow), and enter a reason. The history icon shows the audit trail for that task. Completing a revised task resolves the revision; the reason remains in history. Mark N/A with a reason; it is excluded from the progress denominator.
5. Record comments and machining component requests. Once every applicable checklist item is complete on every unit, use final approval.
6. Activity: review dated and timestamped changes. Settings: toggle theme, edit department leads, export or import backups, change demo account.

## Structure

- `app/` — Next.js App Router pages, routes, layout, global design tokens, web app manifest.
- `components/` — reusable React components for dashboard, cards, checklist, project detail, forms, navigation, settings.
- `lib/model.ts` — typed production records, preserved V1.1 seed, calculation functions, audit events, V1.1/V2 backup validation and import.
- `public/` — local app icon assets.
- `tests/model.test.ts` — automated tests of task states, progress, revision history, N/A, final approval, backup migration and deadline math.
- `tests/browser-smoke.py` — optional browser workflow smoke test (Python Playwright + Chromium; requires running app).

## Decisions and limitations

- The project is a working frontend prototype, not a deployed or production-secure application. All data is stored in browser localStorage using a new key; accounts and PIN are demo-only; no shared backend or role enforcement. The UI has no audit-delete button, but local storage and backup restore are not tamper-proof.
- Legacy V1.1 JSON backups can be imported in Settings. Import replaces this browser's records after confirmation; export first. No individual employee assignment or attendance tracking is included, per the revised requirements.
- Dates use Asia/Karachi for display. Deadline alerts are generated in-app from due dates (no push notifications). Each applicable checklist item has equal weight. N/A items are excluded; all-N/A projects cannot be approved. Reopening any required task on a completed project clears its approval.
- Seed data is historical; demo data are illustrative, including the December 24 date for DEMO-01. There is no fabricated progress for the original V1.1 records.
- Project photo areas use icons as placeholders pending approved COMBAXX photos. English UI only; Urdu localization and the final exact design system/Figma variable synchronization remain future work. No Figma file was changed.
- Web app manifest and icons are included as a starting point for installability. No offline service worker or cloud deployment is included.
- Before factory rollout, Huzaifa should connect a database and backend, secure authentication and authorization, server-side validation, append-only audit logging, production dependency rules, backups, and a deployment with HTTPS.

The package-lock.json pins resolved dependencies. Node modules and generated build files are deliberately excluded.
