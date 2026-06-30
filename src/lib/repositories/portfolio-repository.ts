import { defaultPortfolioData } from "@/lib/mock-data";
import { normalizePortfolioData } from "@/lib/property-helpers";
import type { PortfolioData } from "@/lib/types";

export const PORTFOLIO_STORAGE_KEY = "mission-control-blank-portfolio-v1";

export interface PortfolioRepository {
  load(): PortfolioData;
  save(data: PortfolioData): void;
  reset(): void;
}

export class LocalStoragePortfolioRepository implements PortfolioRepository {
  constructor(private readonly storageKey = PORTFOLIO_STORAGE_KEY) {}

  load(): PortfolioData {
    if (typeof window === "undefined") {
      return defaultPortfolioData;
    }

    try {
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) return defaultPortfolioData;
      return normalizePortfolioData(JSON.parse(stored) as PortfolioData);
    } catch {
      return defaultPortfolioData;
    }
  }

  save(data: PortfolioData): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(this.storageKey, JSON.stringify(data));
  }

  reset(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(this.storageKey);
  }
}

export const portfolioRepository = new LocalStoragePortfolioRepository();
