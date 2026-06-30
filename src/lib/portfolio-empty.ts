import type { PortfolioData } from "./types";

export function isBlankPortfolio(data: PortfolioData): boolean {
  return (
    data.properties.length === 0 &&
    data.mortgages.length === 0 &&
    data.investments.length === 0 &&
    data.entities.length === 0 &&
    data.compliance.length === 0
  );
}
