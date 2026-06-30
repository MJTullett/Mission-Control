# Mission Control — Blank Template

> **This is the share-safe blank template version (v0.3.1).**  
> It ships with **no personal portfolio data** — no real names, addresses, property values, mortgage balances, or company details. The app opens with an empty portfolio so you can add your own information safely.

For the full version with sample data, use the separate `mission-control` project.

## What’s included

- Same app structure, design, calculations, and pages as Mission Control
- Empty default portfolio in `src/lib/mock-data.ts`
- Separate localStorage keys (`mission-control-blank-*`) so it never loads data from the main app
- Getting-started guide on the dashboard

## Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS v4**
- **Recharts** for data visualisation
- **Supabase-ready** schema (see `supabase/schema.sql`)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

You will see empty states prompting you to:

1. Configure **Settings** (FI target and projection assumptions)
2. Add an **Entity** (ownership structure)
3. Add **Properties**, **Mortgages**, and **Investments**

## Environment Variables

Copy `.env.example` to `.env.local` when connecting Supabase:

```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Sections

| Route | Description |
|-------|-------------|
| `/` | Dashboard — net worth, freedom score, charts |
| `/properties` | Property portfolio with yields and cash flow |
| `/mortgages` | Mortgage register and remortgage alerts |
| `/investments` | Pension, ISA, GIA, and cash |
| `/entities` | Personal and company ownership structures |
| `/compliance` | Gas safety, EICR, insurance deadlines |
| `/retirement` | Age 37–67 projection |
| `/decision-engine` | Compare buy vs pay down vs invest |
| `/settings` | Projection assumptions and FI target |

## Data persistence

Portfolio data is stored in **localStorage** under `mission-control-blank-portfolio-v1`. Projection settings use `mission-control-blank-projection-settings-v1`. Metric privacy uses `mission-control-blank-metric-privacy-v1`.

Default seed data is empty in `src/lib/mock-data.ts`. The repository pattern in `src/lib/repositories/portfolio-repository.ts` makes swapping to Supabase straightforward.

### CRUD forms

Shared form components live in `src/components/forms/`. Each form accepts an `onSubmit` callback with typed values — replace the context handlers with Supabase mutations when ready.

| Page | Add | Edit | Delete |
|------|-----|------|--------|
| `/properties` | ✓ | ✓ | ✓ (cascades mortgages & compliance) |
| `/mortgages` | ✓ | ✓ | ✓ |
| `/investments` | ✓ | ✓ | ✓ |
| `/entities` | ✓ | ✓ | ✓ (blocked if properties linked) |
| `/compliance` | ✓ | ✓ | ✓ |

## Calculations

Calculation utilities are in `src/lib/calculations.ts`. Behaviour rules are documented in `MISSION_CONTROL_SPEC.md`.

When ready to connect Supabase, run `supabase/schema.sql` in your project SQL editor and replace mock data imports with Supabase queries.

## Sharing this copy

Safe to share or publish — no personal data is bundled. Users should still avoid committing their own `.env.local` or exported localStorage dumps if they add real figures locally.
