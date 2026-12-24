# COMBAXX Factory OS — Next.js beta

Next.js App Router, React, and TypeScript source for the reviewed dashboard, production and raw material workflow (23 December 2026). This is a browser-local beta; **not a secure multi-user factory deployment**.

## Run locally

Node.js 20.9+ and npm.

```bash
npm ci
npm run dev
```

Open http://localhost:3000, select a demo account and enter PIN `1234`.

```bash
npm test
npm run build
npm run typecheck
npm start
```

## What is included

- Revised overview with image thumbnails, project search, status filters, dynamic production chart, and Create project / Add stock buttons.
- Order overview with machine photograph, checklist-based progress, completion and revision counts, department cards, deadline, comments and approval.
- Per-unit checklists, reversible completion, required revision reasons, revision history and N/A handling.
- Inventory and stock adjustments, raw material requisitions parsed from pasted messages, editable drafts, order dates, partial/full receipt, timestamps and original message history.
- Daily tasks/activity, demo roles, light/dark theme, responsive navigation and image uploads.
- Twelve historical project rows from the existing application and a separately labelled illustrative Chest Press order. New inventory and requisitions start empty. The sample WhatsApp request is explicitly labelled.
- Existing browser storage key is retained, with backup import/export in Settings. Older deep links under `/production/[id]` continue to work.

## Vercel preview and production

This branch uses standard Next.js server deployment rather than the ChatGPT Site static-export configuration. Connect the existing repository in Vercel, select the Next.js framework preset, and review a deployment of this branch. No environment variables are necessary for the local-only beta.

Do not treat the demo PIN or UI role checks as real security. Do not enter confidential live factory data into the public demo. The app needs a shared database, server-side access control and authentication before factory-wide use. Supabase schema and integration are a separate upcoming phase; none are configured here.

Reference machine photographs are labelled where they are not exact COMBAXX images. The older screenshots in the repository's preview directory depict the initial version. No production credentials, live backups, build outputs or node_modules are included.
