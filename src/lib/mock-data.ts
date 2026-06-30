import type { PortfolioData } from "./types";

/** Blank template defaults — no personal portfolio data. */
export const defaultPortfolioData: PortfolioData = {
  profile: {
    currentAge: 37,
    targetWorkOptionalAge: 55,
    targetPassiveIncome: 60_000,
  },
  home: {
    address: "",
    currentValuation: 0,
    mortgageBalance: 0,
    monthlyPayment: 0,
  },
  entities: [],
  properties: [],
  mortgages: [],
  investments: [],
  compliance: [],
};

/** @deprecated Use defaultPortfolioData or usePortfolio() */
export const portfolioData = defaultPortfolioData;
