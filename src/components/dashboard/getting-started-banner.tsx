import Link from "next/link";

const steps = [
  {
    href: "/settings",
    title: "Configure settings",
    description: "Set your FI target and projection assumptions.",
  },
  {
    href: "/entities",
    title: "Add an entity",
    description: "Create a personal or company ownership structure.",
  },
  {
    href: "/properties",
    title: "Add your first property",
    description: "Track valuation, rent, mortgage, and ownership.",
  },
  {
    href: "/mortgages",
    title: "Track mortgages",
    description: "Register home and buy-to-let mortgage balances.",
  },
  {
    href: "/investments",
    title: "Add investments",
    description: "Include pension, ISA, GIA, and cash holdings.",
  },
];

export function GettingStartedBanner() {
  return (
    <section className="mb-8 rounded-xl bg-surface p-5 ring-1 ring-emerald-500/20 sm:p-6">
      <h2 className="text-base font-semibold text-foreground">Welcome to Mission Control</h2>
      <p className="mt-1 text-sm text-muted">
        This is the blank template version. Your portfolio starts empty — add your own data
        below. Nothing is pre-filled and no personal data is included.
      </p>
      <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.href}>
            <Link
              href={step.href}
              className="block rounded-lg bg-surface-elevated p-4 ring-1 ring-border transition-colors hover:ring-emerald-500/30"
            >
              <p className="text-xs font-medium text-emerald-400">Step {index + 1}</p>
              <p className="mt-1 text-sm font-medium text-foreground">{step.title}</p>
              <p className="mt-0.5 text-xs text-muted">{step.description}</p>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
