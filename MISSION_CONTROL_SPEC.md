# Mission Control — Application Spec

This document is the **rulebook** for the Mission Control personal finance dashboard. All features, formatting, calculations, and UI changes must follow these rules.

When behaviour changes, update this spec in the same pull request or commit.

---

## 1. Purpose

Mission Control is a **private dashboard** for tracking:

- Property portfolio and equity
- Mortgages and remortgage deadlines
- Investments (pension, ISA, GIA, cash)
- Ownership entities (personal and limited companies)
- Compliance dates (gas safety, EICR, insurance, mortgage expiry)
- Retirement projections and financial independence progress
- Capital allocation decisions (buy property vs pay down debt vs invest)

**Primary goals:**

- Give a clear picture of net worth, passive income, and progress toward work-optional living
- Keep data editable, accurate, and persistent
- Remain Supabase-ready without coupling the UI to a specific backend

**Target user context (defaults):**

- Current age: 37
- Target work-optional age: 55
- Target passive income: £60,000/year

---

## 2. Design principles

- **Dark, calm, professional** — Mission Control should feel like a polished financial dashboard, not a spreadsheet.
- **Mobile-first layout** — All pages must work on phone, tablet, and desktop.
- **Clarity over density** — Show the most important numbers first; details on drill-down pages.
- **Single source of truth for behaviour** — Shared components (`NumericInput`, `formatCurrency`, `PortfolioProvider`) over one-off implementations.
- **Small, safe changes** — Prefer focused diffs over sweeping refactors.
- **Backend-agnostic forms** — Forms emit typed values via `onSubmit`; persistence lives in context/repository today, Supabase tomorrow.
- **No silent data loss** — Deletes require confirmation; entity deletes blocked when properties are linked.

**Visual tokens:**

- Dark slate background, emerald accents for positive/progress states
- Rose/amber for debt, warnings, and urgent compliance
- Ring-based cards (`ring-1 ring-border`), rounded-xl surfaces

---

## 3. Formatting rules

| Context | Rule |
|---------|------|
| Locale | `en-GB` for all user-facing numbers and dates |
| Currency symbol | `£` (GBP) |
| Dashboard metric cards | May round to **nearest pound** (0 decimal places) |
| Detail pages & forms | Preserve meaningful decimals |
| Compact notation | Allowed on dashboard only (e.g. `£853k`) via `formatCurrency({ compact: true })` |
| Percentages (display) | Suffix `%`; default 1 decimal via `formatPercent()` unless context requires more |
| Lists & tables | Use shared formatters — never hand-roll `toFixed()` in components |

**Do not round while typing.** Rounding is for **display only** (dashboard cards, formatted read-only values, blur normalisation in inputs).

---

## 4. Numeric input rules

All editable numeric fields **must** use the shared `NumericInput` component (`src/components/forms/numeric-input.tsx`) with the appropriate `kind`.

| Rule | Detail |
|------|--------|
| Input type | `type="number"` with `inputMode="decimal"` |
| Component | `NumericInput` — never raw `<input type="number">` in forms |
| While typing | Preserve partial input: `123`, `123.`, `123.45`, `50.5` |
| On blur | Normalise display via `formatNumericOnBlur()` — do not round on every keystroke |
| Validation | Use `validNumeric()`, `minNumber()`, `maxNumber()` from `validation.ts` on submit |
| Parsing | Use `parseNumber()` from `numeric-utils.ts` — strips commas, handles trailing `.` |
| State in forms | Store as **string** while editing; parse to number only on submit |

**Kind → step mapping** (defined in `NUMERIC_KIND_CONFIG`):

| Kind | `step` | Blur decimals | Use for |
|------|--------|---------------|---------|
| `currency` | `0.01` | 2 | Money fields |
| `percentage` | `0.01` | 2 | Fees, yields, growth rates, deposit % |
| `ownership` | `0.1` | 1 | Entity/property ownership % |
| `interestRate` | `0.001` | 3 | Mortgage interest rates |
| `default` | `0.01` | 2 | Fallback |

---

## 5. Currency rules

- **All money values are GBP.**
- **Editable money fields must allow decimals.**
- Use `step="0.01"` for all currency fields (`kind="currency"`).
- Display via `formatCurrency()` in `src/lib/calculations.ts`:
  - Dashboard: default **0 decimals** (nearest pound)
  - Forms & detail: pass `{ decimals: 2 }` when pence matter
- Prefix inputs with `£` in forms; do not store the symbol in data.
- Store amounts as plain numbers (pounds, not pence).
- Examples that must work: `123.45`, `900`, `78236.50`

---

## 6. Percentage and interest rate rules

### Percentages

- Use `step="0.01"` for percentage fields (`kind="percentage"`).
- Applies to: management fees, projected growth rates, deposit percentages, freedom score display context.
- Ownership percentages use `kind="ownership"` with `step="0.1"` (e.g. `50.5%`).
- Display via `formatPercent(value, decimals)`.
- Valid range for ownership and fee fields: **0–100** unless spec says otherwise.

### Interest rates

- Use `step="0.001"` for interest rate fields (`kind="interestRate"`).
- Applies to: mortgage rates, decision engine mortgage rate input.
- Store as a number (e.g. `5.1` means 5.1%, not 0.051).
- Examples that must work: `4.25`, `5.125`, `5.2`

### Yields (calculated, read-only)

- Gross yield = `(monthlyRent × 12) / currentValuation × 100`
- Display with `formatPercent()`; not directly edited.

---

## 7. Date rules

- **Display dates in UK format:** `15 Mar 2026` via `formatDateUK()` in `src/lib/format.ts`.
- **Form inputs** use `<input type="date">` with ISO `YYYY-MM-DD` values internally.
- Convert stored/display dates with `formatDateInputValue()` when populating date fields.
- Compliance alerts: flag items due within **90 days**; urgent styling at ≤30 days.
- Mortgage remortgage alert dates are first-class fields, separate from fixed-rate expiry.

---

## 8. Property data rules

Each property record includes:

| Field | Type | Notes |
|-------|------|-------|
| `address` | string | Required |
| `entityId` | string | Links to ownership entity |
| `ownershipPercentage` | number | User's effective share (0–100) |
| `currentValuation` | number | GBP, decimals allowed |
| `mortgageBalance` | number | Current balance; 0 if none |
| `plannedMortgageBalance` | number? | Optional — for pending finance |
| `monthlyMortgagePayment` | number | GBP |
| `monthlyRent` | number | GBP |
| `managementFeePercent` | number | % of rent |
| `notes` | string? | Optional free text |
| `isHome` | boolean | Marks primary residence; only one property at a time |
| `includeInNetWorth` | boolean | When false, exclude value, equity, and debt from net worth totals |

**Calculated metrics** (via `calculatePropertyMetrics()`):

- `ownershipFactor` = `ownershipPercentage / 100`
- Full property figures: equity, net cash flow, gross yield, LTV (based on full valuation and debt)
- **User's economic share** (all figures below multiply full amounts by `ownershipFactor`):
  - User property value = `currentValuation × ownershipFactor`
  - User mortgage debt = effective mortgage balance × `ownershipFactor`
  - User equity = `(currentValuation − effective mortgage balance) × ownershipFactor`
  - User rental income = `monthlyRent × ownershipFactor`
  - User management fees = management fees × `ownershipFactor`
  - User net cash flow = net cash flow × `ownershipFactor`

**Effective mortgage balance:** use `mortgageBalance`, or `plannedMortgageBalance` if balance is 0.

**Dashboard and portfolio totals** use ownership-adjusted property equity, debt, and value for properties where `includeInNetWorth` is true. Home mortgage (`data.home`) is always 100% owned. Passive rental income includes all properties regardless of net worth inclusion.

**Delete behaviour:** deleting a property cascades removal of linked mortgages and compliance items.

---

## 9. Mortgage data rules

Each mortgage record includes:

| Field | Type | Notes |
|-------|------|-------|
| `lender` | string | Required |
| `propertyId` | string | Property or `"home"` for primary residence |
| `balance` | number | GBP |
| `interestRate` | number | Percentage; `step="0.001"` in forms |
| `monthlyPayment` | number | GBP |
| `type` | `interest_only` \| `repayment` | |
| `fixedRateExpiry` | date | ISO string |
| `remortgageAlertDate` | date | ISO string |

Total debt on the dashboard = home mortgage + user share of property mortgage balances where `includeInNetWorth` is true.

---

## 10. Investment data rules

Each investment record includes:

| Field | Type | Notes |
|-------|------|-------|
| `type` | `pension` \| `isa` \| `gia` \| `cash` | |
| `name` | string | Required |
| `currentValue` | number | GBP |
| `monthlyContribution` | number | GBP |
| `projectedGrowthRate` | number | Annual %; `step="0.01"` |

Investment totals feed net worth and retirement projections. Cash uses a lower growth assumption in seed data.

---

## 11. Calculation rules

All calculations live in `src/lib/calculations.ts`. Keep functions **pure and non-recursive**.

| Metric | Rule |
|--------|------|
| Net worth | Included property value (ownership-adjusted) + investment value − included property mortgage debt |
| Freedom score | `(annualPassiveIncome / targetPassiveIncome) × 100` |
| Passive income | Sum of user net rental cash flows × 12 |
| Property debt | Sum of user mortgage debt for properties with `includeInNetWorth` true |
| Work-optional age | Project forward using editable rent growth, investment return, inflation-adjusted FI target, and 4% investment withdrawal |
| Retirement projection | Age 37→67; uses editable property growth, rent growth, and investment return from Settings |
| Decision engine | Compare buy / pay down / invest; uses editable maintenance, void, and investment return assumptions |

**Do not call `calculateDashboardMetrics()` from within its own helpers** — pass derived values as arguments to avoid recursion.

**Display vs storage:**

- Internal calculations use full floating-point precision.
- Dashboard cards may round to nearest pound for display only.
- **Forms must preserve decimal inputs** — never coerce to integer on change.

---

## 12. UX rules

- **Navigation:** persistent sidebar; mobile hamburger menu. Settings at `/settings` for projection assumptions.
- **CRUD pages:** every entity section has Add, Edit, Delete (with confirmation).
- **Empty states:** friendly message when no records exist.
- **Loading:** show hydration state on dashboard while localStorage loads.
- **Compliance:** colour-code by urgency (≤30 days rose, ≤90 days amber).
- **Metric cards:** label, primary value, optional subtext; icon accent by category.
- **Dashboard privacy:** each metric card has an individual Eye / Eye-Off toggle in the top-right corner. Hidden cards mask only the primary value (`£••••••` for currency metrics, `••••••` for non-currency). Label, category icon, and subtext remain visible. Per-card state persists in localStorage (`mission-control-blank-metric-privacy-v1`). A header **Hide All / Show All** control toggles every card at once; individual cards can still be overridden afterwards.
- **Forms:** modal dialogs; validate on submit; show inline field errors.
- **Accessibility:** labels on all inputs; `aria-label` on icon-only buttons.

---

## 13. Development workflow

1. **Read this spec** before starting work.
2. **Keep changes small** — one concern per change where possible.
3. **Test every change** with:
   ```bash
   npm run build
   ```
4. Run `npm run lint` when touching TS/TSX files.
5. **Do not make sweeping architecture changes** without updating this spec first.
6. **Persistence:** localStorage via `PortfolioRepository` until Supabase is connected; key: `mission-control-blank-portfolio-v1`. Projection assumptions persist separately at `mission-control-blank-projection-settings-v1`.
7. **New numeric fields:** must use `NumericInput` with the correct `kind` — no exceptions.
8. **New formatters:** add to `lib/format.ts` or `lib/calculations.ts`, not inline in components.
9. **New entity types or fields:** update `src/lib/types.ts`, mock seed data, Supabase schema, and this spec.
10. **Health check:** see `PROJECT_HEALTH.md` for audit procedures.

### Stack (current)

- Next.js 15 App Router, TypeScript, Tailwind CSS v4
- Recharts for charts
- Local inline SVG icons (`src/components/icons/`)
- Supabase schema prepared but not yet wired

### File conventions

| Concern | Location |
|---------|----------|
| Types | `src/lib/types.ts` |
| Calculations | `src/lib/calculations.ts` |
| Formatting | `src/lib/format.ts`, `formatCurrency()`, `formatPercent()` |
| Numeric inputs | `src/components/forms/numeric-input.tsx` |
| Portfolio state | `src/context/portfolio-context.tsx` |
| Seed data | `src/lib/mock-data.ts` |
| DB schema | `supabase/schema.sql` |

---

## Quick reference — non-negotiables

- All money values are **GBP**.
- Editable money fields **must allow decimals**.
- `step="0.01"` for **currency** and **percentage** fields.
- `step="0.001"` for **interest rate** fields.
- **Do not round while typing.**
- **Only round for display** (dashboard may use nearest pound).
- **Forms must preserve decimal inputs.**
- **Dates display in UK format.**
- Each change should be **small and tested with `npm run build`**.
- **Do not make sweeping architecture changes** without updating this spec.
