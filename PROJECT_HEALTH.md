# Mission Control — Project Health Report

**Generated:** 29 June 2026  
**Project:** `/Users/murren/Projects/mission-control`  
**Scope:** Read-only health check — no code changes were made.

---

## Executive summary

| Check | Result |
|-------|--------|
| `npm run build` | **PASS** (exit 0) |
| `npm run lint` | **PASS** (exit 0, no warnings/errors) |
| `npx tsc --noEmit` (after build) | **PASS** (exit 0) |
| Production runtime (all 8 routes) | **PASS** (HTTP 200, no error markers in HTML) |
| Missing imports | **None detected** |
| TypeScript errors (source) | **None** |
| Runtime errors (server-rendered pages) | **None detected** |

**Overall status: Healthy** — the project builds, lints, type-checks, and serves all routes without errors. A few non-blocking maintenance items and code-duplication patterns are noted below.

---

## 1. Build (`npm run build`)

**Status: PASS**

```
Next.js 15.5.19
✓ Compiled successfully
✓ Linting and checking validity of types
✓ Generating static pages (11/11)
```

All app routes built as static content:

| Route | Size | First Load JS |
|-------|------|---------------|
| `/` | 3.79 kB | 227 kB |
| `/properties` | 4.52 kB | 119 kB |
| `/mortgages` | 4.11 kB | 118 kB |
| `/investments` | 3.66 kB | 118 kB |
| `/entities` | 3.37 kB | 118 kB |
| `/compliance` | 3.31 kB | 118 kB |
| `/retirement` | 2.27 kB | 225 kB |
| `/decision-engine` | 1.41 kB | 113 kB |

**Note:** `next.config.ts` is empty (default config). No custom vendor-chunk or experimental settings.

---

## 2. Lint (`npm run lint`)

**Status: PASS**

```
✔ No ESLint warnings or errors
```

**Informational (not a failure):**

- `next lint` is deprecated and will be removed in Next.js 16. Migration to ESLint CLI is recommended (`npx @next/codemod@canary next-lint-to-eslint-cli`).

---

## 3. TypeScript errors

### After a successful build (`npx tsc --noEmit`)

**None.** Exit code 0, no diagnostic output.

### Stale `.next` edge case (observed during check)

Running `tsc --noEmit` when `.next/types/` is **partially missing or out of sync** produced **10 × TS6053** errors (files not found under `.next/types/**`). These are **environment/cache issues**, not application source bugs. They resolve after `npm run build` regenerates `.next/types/`.

**Example:**

```
error TS6053: File '.next/types/app/page.ts' not found.
  Matched by include pattern '.next/types/**/*.ts' in tsconfig.json
```

**Recommendation (for future, not applied):** Run `npm run build` before standalone `tsc`, or delete `.next` and rebuild if TS6053 appears.

---

## 4. Runtime errors

**Method:** Production server (`next start -p 3003`), HTTP GET via Node for all routes, response body scanned for `Error:`, `ENOENT`, `Module not found`, `Application error`.

| Route | HTTP status | Runtime error |
|-------|-------------|---------------|
| `/` | 200 | None |
| `/properties` | 200 | None |
| `/mortgages` | 200 | None |
| `/investments` | 200 | None |
| `/entities` | 200 | None |
| `/compliance` | 200 | None |
| `/retirement` | 200 | None |
| `/decision-engine` | 200 | None |

**Not tested in this check:**

- Client-only interactions (modals, forms, localStorage CRUD, delete confirmations)
- Browser hydration mismatches
- Recharts rendering in a real browser
- Dev server (`npm run dev`) HMR behaviour

---

## 5. Missing imports

**Static analysis:** All `@/` and relative imports under `src/` were resolved against the filesystem.

**Result: None.** Every import path resolves to an existing file (including `index.ts` / `index.tsx` barrel paths).

---

## 6. Duplicate functions

Analysis covers **function name collisions across files** (module-scoped duplicates) and **near-duplicate UI helpers**.

### 6.1 Same function name in multiple files (module-local)

These are **not export conflicts** (each is scoped to its file) but represent **copy-pasted patterns**:

| Function name | Occurrences | Files |
|---------------|-------------|-------|
| `closeModal` | 5 | `src/app/compliance/page.tsx`, `entities/page.tsx`, `investments/page.tsx`, `mortgages/page.tsx`, `properties/page.tsx` |
| `validate` | 5 | All five form components in `src/components/forms/` |
| `handleSubmit` | 5 | All five form components in `src/components/forms/` |

### 6.2 Near-duplicate UI helpers (same implementation pattern)

| Function | File | Notes |
|----------|------|-------|
| `SummaryStat` | `src/app/properties/page.tsx` | Label + value stat box |
| `StatCard` | `src/app/retirement/page.tsx` | Same structure as `SummaryStat` |
| `Stat` | `src/components/dashboard/property-card.tsx` | Smaller variant (label + value) |

These three components render the same `{ label, value }` pattern with nearly identical JSX/markup.

### 6.3 Intentional / non-issues

- **Icon components** in `src/components/icons/index.tsx` — many similarly structured exports; expected for an icon set.
- **`getEntityName` / `getPropertyAddress`** — defined in `src/lib/portfolio-helpers.ts` and re-exposed via `usePortfolio()` context wrappers; not duplicate implementations.

---

## 7. Additional findings (non-blocking)

### Dependency vulnerabilities (`npm audit`)

| Severity | Count | Package | Issue |
|----------|-------|---------|-------|
| Moderate | 2 | `postcss` (via `next`) | [GHSA-qx2v-qp2m-jg93](https://github.com/advisories/GHSA-qx2v-qp2m-jg93) — XSS via unescaped `</style>` in CSS stringify |

Fix suggested by npm requires `npm audit fix --force` (would downgrade Next.js — **not recommended** without review).

### Dead / unused exports

| Symbol | Location | Notes |
|--------|----------|-------|
| `formatInvestmentTotal` | `src/components/dashboard/section-card.tsx` | Exported but never imported elsewhere |
| `portfolioData` | `src/lib/mock-data.ts` | Deprecated alias; no usage in `src/` outside definition |
| `getFreedomScoreColor` | `src/lib/calculations.ts` | Exported but unused in app pages/components |
| `resetToDefaults` | `src/context/portfolio-context.tsx` | Exposed on context but no UI calls it |
| `isSupabaseConfigured` / `supabase` | `src/lib/supabase/client.ts` | Present for future use; not wired into UI |

### Architecture / consistency notes

| Item | Detail |
|------|--------|
| **Decision Engine** | Does not use `usePortfolio()` — uses local `useState` defaults only |
| **Supabase** | `.env.example` exists; no `.env.local` configured; client returns `null` when unset |
| **Git** | Not verified in this check |
| **lucide-react** | Removed; icons served from `src/components/icons/index.tsx` |

### Environment warnings (npm)

```
npm warn Unknown env config "devdir"
```

Observed on every npm command — local npm config, not a project code issue.

---

## 8. Commands run

```bash
npm run build          # PASS
npm run lint           # PASS
npx tsc --noEmit       # PASS (after build)
# Production runtime check on ports 3003 (all routes 200)
# Static import resolution scan of src/
# Duplicate function name scan of src/
npm audit              # 2 moderate (transitive via next/postcss)
```

---

## 9. Issue count summary

| Category | Count |
|----------|-------|
| Build failures | 0 |
| Lint errors | 0 |
| Lint warnings | 0 |
| TypeScript errors (source, post-build) | 0 |
| TypeScript errors (stale `.next` cache) | 10 (environmental) |
| Runtime errors (HTTP page load) | 0 |
| Missing imports | 0 |
| Duplicate function names (cross-file) | 3 names × multiple files |
| Near-duplicate UI helpers | 3 components |
| npm audit (moderate) | 2 |
| Dead/unused exports | 5 |

---

*End of report. No fixes were applied per request.*
