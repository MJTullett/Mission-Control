"use client";

import type { ReactNode } from "react";
import { PortfolioProvider } from "@/context/portfolio-context";
import { ProjectionSettingsProvider } from "@/context/projection-settings-context";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <PortfolioProvider>
      <ProjectionSettingsProvider>{children}</ProjectionSettingsProvider>
    </PortfolioProvider>
  );
}
