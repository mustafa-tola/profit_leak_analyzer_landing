# Marginovia Freight Demo — Checkpoint

Status: design and repository assessment checkpoint only. No freight implementation code is retained in this branch.

Date: 29 November 2026

## What was completed

- Reviewed `Marginovia_Freight_Demo_SRS_v0.1.md` and `data contract/Data_Contract_v0.1.md` as the requirements baseline.
- Assessed the application architecture, authentication, tenancy, persistence, financial engine, UI components and tests.
- Created branch `feature/freight-forwarding-demo` from the latest `origin/main`.
- Reviewed the proposed design and corrected critical integration and financial-integrity gaps before implementation.
- Stopped an in-progress engine implementation at a safe point and removed its incomplete, untracked files. No partial code remains.

## Repository assessment

- The app is **Vite 5 + React 18 + TypeScript**, with a separate Node HTTP API and PostgreSQL/Prisma persistence. It is not Next.js, despite the SRS draft's technology-direction note.
- Authentication is Clerk-based on frontend and API; a dev-only `x-seller-id` adapter is blocked in production.
- Existing COD functionality lives in `src/engine`, `src/ingestion`, `src/api` and `src/pages/views`. It must not be changed by freight work.
- Existing tests: 9 default test files plus 1 opt-in integration file.
- Reusable UI primitives: `Button`, `Card`, `Badge`, `Alert`, `Input`, `Select`, `EmptyState`; styling uses the Marginovia navy/emerald CSS variables in `src/index.css`.

## Locked design decisions

1. Add an industry selector at `/industries` and a protected freight preview at `/app/freight/*`. The static freight route must be registered before `/app/*`, otherwise `AppPage` falls back to the COD dashboard.
2. The freight page must repeat the existing Clerk-key fallback and `SignedOut`/`SignedIn` structure, with `forceRedirectUrl="/app/freight"` and state keyed by Clerk session/org.
3. Freight analysis stays in browser memory. No new server endpoint, Prisma model or persistence is introduced; no freight CSV leaves the browser.
4. Add an isolated `src/freight/` module. Do not import or modify the COD engine, ingestion spec, API service or existing views.
5. Internal arithmetic uses `bigint` paisa with a maximum bound and sum checks. Machine output uses signed integer paisa strings or `null`; PKR decimals are only for display and CSV.
6. Strict, independent CSV grammar: exact headers/order, optional BOM, CRLF/LF, quoted fields, no blank logical records, strict dates and money, file/row limits.
7. Track per-metric reliability separately for revenue, cost, receivables, payables and baseline. Incomplete coverage is provisional, not a zero value.
8. Comparable cohort = known baselines, complete revenue/cost coverage and reliable revenue/cost/baseline. Net variance and gross adverse variance use only that cohort.
9. Exactly six business rules: `UNDERBILLING`, `EXCESS_SUPPLIER_COST`, `OUTSTANDING_RECEIVABLE`, `UNBILLED_REIMBURSEMENT`, `DUPLICATE_SUPPLIER_INVOICE`, `NEGATIVE_JOB_MARGIN`. Finding exposures may overlap and are never summed into a leakage total.
10. Deterministic fingerprint from sorted canonical rows plus cutoff and versions; no timestamps in financial results or finding identities.
11. Exports derive from one frozen run snapshot, use PKR-labelled headers, include run ID and cutoff, leave unknowns blank and escape formula-like text.
12. Reset clears files, cutoff override, result, filters and selection. A blocked analysis must not silently replace a previous valid result.

## Verification at this checkpoint

- `npm test`: 71 passed, 1 skipped (72 total).
- `npm run build`: passed.
- `npm run lint`: passed.
- `git diff --stat`: empty apart from this checkpoint document.
- Existing e-commerce behaviour remains unchanged.

## Not completed

- Fixtures and independent expected-output manifest.
- Financial engine, validation, rules and exports.
- Five UI screens and API/UI integration.
- Freight-specific tests and end-to-end verification.

## Continuation prompt

Continue the Marginovia freight forwarding demo from this checkpoint on branch `feature/freight-forwarding-demo`.

Read `website/docs/FREIGHT_DEMO_CHECKPOINT.md`, `Marginovia_Freight_Demo_SRS_v0.1.md` and `data contract/Data_Contract_v0.1.md` first. Preserve the locked design decisions. Implement in small atomic slices, verifying each slice with tests, lint and build before starting the next:

1. Build the 12-job synthetic fixture and independent expected-output manifest.
2. Build the isolated freight parser, validation and pure financial engine with BigInt paisa arithmetic.
3. Implement the six rules, diagnostics, provenance, deterministic fingerprints and CSV exports.
4. Add freight unit tests covering the SRS acceptance matrix; keep all existing tests unchanged.
5. Add `/industries` and protected `/app/freight/*` routes, then the five screens: industry selection, import, dashboard, jobs/detail and findings/diagnostics.
6. Re-run existing e-commerce regression, security checks, build, lint and tests. Report actual counts and any limitations.

Do not refactor the COD engine or touch existing e-commerce behaviour. Stop after each slice and report the verified result.
