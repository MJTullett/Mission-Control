"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  Calculator,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Landmark,
  LayoutDashboard,
  Menu,
  PiggyBank,
  Rocket,
  Settings,
  X,
} from "@/components/icons";
import { useState } from "react";
import { useProjectionSettings } from "@/context/projection-settings-context";
import { usePortfolio } from "@/context/portfolio-context";
import { calculateDashboardMetrics, formatCurrencyCompact } from "@/lib/calculations";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/properties", label: "Properties", icon: Building2 },
  { href: "/mortgages", label: "Mortgages", icon: Landmark },
  { href: "/investments", label: "Investments", icon: PiggyBank },
  { href: "/entities", label: "Entities", icon: Building2 },
  { href: "/compliance", label: "Compliance", icon: ClipboardCheck },
  { href: "/retirement", label: "Retirement", icon: Rocket },
  { href: "/decision-engine", label: "Decision Engine", icon: Calculator },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data, isHydrated } = usePortfolio();
  const { settings, isHydrated: settingsHydrated } = useProjectionSettings();

  const fiTarget = data.profile.targetPassiveIncome;
  const workOptionalAge =
    isHydrated && settingsHydrated
      ? calculateDashboardMetrics(data, settings).projectedWorkOptionalAge
      : data.profile.targetWorkOptionalAge;

  const navContent = (
    <>
      <div className="flex h-16 items-center gap-3 border-b border-border px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 ring-1 ring-emerald-500/30">
          <Rocket className="h-5 w-5 text-emerald-400" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight text-foreground">
              Mission Control
            </p>
            <p className="truncate text-xs text-muted">Financial Dashboard</p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20"
                  : "text-muted hover:bg-surface-elevated hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="border-t border-border p-4">
          <div className="rounded-lg bg-surface-elevated p-3 ring-1 ring-border">
            <p className="text-xs font-medium text-muted">Target</p>
            <p className="mt-1 text-sm font-semibold text-emerald-400">
              {formatCurrencyCompact(fiTarget)} passive / yr
            </p>
            <p className="mt-0.5 text-xs text-muted">Work-optional by {workOptionalAge}</p>
          </div>
        </div>
      )}
    </>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-50 rounded-lg bg-surface p-2 ring-1 ring-border lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-surface ring-1 ring-border transition-transform lg:static lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          collapsed && "lg:w-[72px]"
        )}
      >
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="absolute right-3 top-4 rounded-lg p-1 text-muted hover:text-foreground lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>

        {navContent}

        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="hidden border-t border-border p-3 text-muted hover:text-foreground lg:flex lg:items-center lg:justify-center"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </aside>
    </>
  );
}
