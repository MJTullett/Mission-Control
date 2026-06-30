import type {
  DashboardMetrics,
  DecisionInputs,
  DecisionOption,
  Mortgage,
  PortfolioData,
  ProjectionSettings,
  Property,
  PropertyMetrics,
  RetirementProjection,
} from "./types";
import { getNetWorthProperties } from "./property-helpers";
import {
  DEFAULT_PROJECTION_SETTINGS,
  percentToRate,
} from "./projection-settings-storage";
import {
  formatCurrency,
  formatYield,
} from "./format";

export {
  formatChartAxisThousands,
  formatCurrency,
  formatCurrencyCompact,
  formatFreedomScore,
  formatInterestRate,
  formatNumber,
  formatOwnership,
  formatPercent,
  formatShareOfTotal,
  formatYield,
} from "./format";

export type { CurrencyDisplayMode, FormatCurrencyOptions } from "./format";

export { DEFAULT_PROJECTION_SETTINGS } from "./projection-settings-storage";

const DEFAULT_MORTGAGE_TERM_YEARS = 25;
const INVESTMENT_WITHDRAWAL_RATE = 0.04;
const ANNUAL_DEBT_PAYDOWN_RATE = 0.03;

export function getEffectiveMortgageBalance(property: Property): number {
  return property.mortgageBalance || property.plannedMortgageBalance || 0;
}

export function getOwnershipFactor(property: Property): number {
  return property.ownershipPercentage / 100;
}

export function getPropertyOwnershipFactorById(
  data: PortfolioData,
  propertyId: string
): number {
  if (propertyId === "home") return 1;
  const property = data.properties.find((p) => p.id === propertyId);
  return property ? getOwnershipFactor(property) : 1;
}

export function getMortgageUserShare(data: PortfolioData, mortgage: Mortgage): number {
  return mortgage.balance * getPropertyOwnershipFactorById(data, mortgage.propertyId);
}

export function getMortgageUserMonthlyPayment(
  data: PortfolioData,
  mortgage: Mortgage
): number {
  return mortgage.monthlyPayment * getPropertyOwnershipFactorById(data, mortgage.propertyId);
}

export function calculatePropertyMetrics(property: Property): PropertyMetrics {
  const mortgageBalance = getEffectiveMortgageBalance(property);
  const equity = property.currentValuation - mortgageBalance;
  const ownershipFactor = getOwnershipFactor(property);
  const managementFees = property.monthlyRent * (property.managementFeePercent / 100);
  const netCashFlow =
    property.monthlyRent - property.monthlyMortgagePayment - managementFees;

  const userPropertyValue = property.currentValuation * ownershipFactor;
  const userMortgageDebt = mortgageBalance * ownershipFactor;
  const userEquity = equity * ownershipFactor;
  const userRentalIncome = property.monthlyRent * ownershipFactor;
  const userManagementFees = managementFees * ownershipFactor;
  const userNetCashFlow = netCashFlow * ownershipFactor;

  return {
    equity,
    netCashFlow,
    grossYield: (property.monthlyRent * 12) / property.currentValuation * 100,
    ltv: mortgageBalance > 0 ? (mortgageBalance / property.currentValuation) * 100 : 0,
    managementFees,
    mortgageBalance,
    ownershipFactor,
    userPropertyValue,
    userMortgageDebt,
    userEquity,
    userRentalIncome,
    userManagementFees,
    userNetCashFlow,
    effectiveEquity: userEquity,
    effectiveNetCashFlow: userNetCashFlow,
  };
}

function getAnnualPassiveRentalIncome(data: PortfolioData): number {
  return (
    data.properties
      .map(calculatePropertyMetrics)
      .reduce((sum, m) => sum + m.userNetCashFlow, 0) * 12
  );
}

function getUserPropertyValue(data: PortfolioData): number {
  return getNetWorthProperties(data)
    .map(calculatePropertyMetrics)
    .reduce((sum, m) => sum + m.userPropertyValue, 0);
}

function getUserPropertyDebt(data: PortfolioData): number {
  return getNetWorthProperties(data)
    .map(calculatePropertyMetrics)
    .reduce((sum, m) => sum + m.userMortgageDebt, 0);
}

function getUserPropertyEquity(data: PortfolioData): number {
  return getNetWorthProperties(data)
    .map(calculatePropertyMetrics)
    .reduce((sum, m) => sum + m.userEquity, 0);
}

function getInvestmentValue(data: PortfolioData): number {
  return data.investments.reduce((sum, inv) => sum + inv.currentValue, 0);
}

export function calculateNetWorth(data: PortfolioData): number {
  const includedPropertyValue = getUserPropertyValue(data);
  const includedMortgageDebt = getUserPropertyDebt(data);
  const investmentValue = getInvestmentValue(data);
  return includedPropertyValue + investmentValue - includedMortgageDebt;
}

function projectWorkOptionalAge(
  data: PortfolioData,
  startingAnnualPassiveIncome: number,
  settings: ProjectionSettings
): number {
  const { currentAge, targetPassiveIncome } = data.profile;
  const rentGrowthRate = percentToRate(settings.rentGrowthPercent);
  const investmentGrowthRate = percentToRate(settings.investmentReturnPercent);
  const inflationRate = percentToRate(settings.inflationPercent);

  let annualPassive = startingAnnualPassiveIncome;
  let investmentValue = data.investments.reduce((sum, i) => sum + i.currentValue, 0);
  const monthlyContributions = data.investments.reduce(
    (sum, i) => sum + i.monthlyContribution,
    0
  );
  let inflatedTarget = targetPassiveIncome;

  for (let age = currentAge; age <= 67; age++) {
    const investmentIncome = investmentValue * INVESTMENT_WITHDRAWAL_RATE;
    const totalPassive = annualPassive + investmentIncome;
    if (totalPassive >= inflatedTarget) return age;

    annualPassive *= 1 + rentGrowthRate;
    investmentValue = investmentValue * (1 + investmentGrowthRate) + monthlyContributions * 12;
    inflatedTarget *= 1 + inflationRate;
  }

  return 67;
}

export function calculateDashboardMetrics(
  data: PortfolioData,
  settings: ProjectionSettings = DEFAULT_PROJECTION_SETTINGS
): DashboardMetrics {
  const homeEquity = data.home.currentValuation - data.home.mortgageBalance;

  const passiveRentalIncomeMonthly =
    getAnnualPassiveRentalIncome(data) / 12;
  const passiveRentalIncomeAnnual = passiveRentalIncomeMonthly * 12;

  const propertyEquity = getUserPropertyEquity(data);

  const investmentValue = getInvestmentValue(data);

  const propertyDebt = getUserPropertyDebt(data);
  const totalDebt = data.home.mortgageBalance + propertyDebt;

  const netWorth = calculateNetWorth(data);
  const freedomScore = (passiveRentalIncomeAnnual / data.profile.targetPassiveIncome) * 100;
  const freedomProgress = Math.min(freedomScore, 100);

  const projectedWorkOptionalAge = projectWorkOptionalAge(
    data,
    passiveRentalIncomeAnnual,
    settings
  );

  return {
    netWorth,
    propertyEquity,
    homeEquity,
    totalDebt,
    passiveRentalIncome: passiveRentalIncomeMonthly,
    passiveRentalIncomeAnnual,
    investmentValue,
    freedomScore,
    freedomProgress,
    projectedWorkOptionalAge,
    cashFlowMonthly: passiveRentalIncomeMonthly,
  };
}

export function generateRetirementProjections(
  data: PortfolioData,
  settings: ProjectionSettings = DEFAULT_PROJECTION_SETTINGS
): RetirementProjection[] {
  const projections: RetirementProjection[] = [];
  const { currentAge, targetPassiveIncome } = data.profile;
  const propertyGrowthRate = percentToRate(settings.propertyGrowthPercent);
  const rentGrowthRate = percentToRate(settings.rentGrowthPercent);
  const investmentGrowthRate = percentToRate(settings.investmentReturnPercent);
  const debtPaydownRate = ANNUAL_DEBT_PAYDOWN_RATE;

  let propertyValue = getUserPropertyValue(data);
  let mortgageDebt = getUserPropertyDebt(data);
  let investmentValue = getInvestmentValue(data);
  let annualRent = getAnnualPassiveRentalIncome(data);

  const monthlyContributions = data.investments.reduce(
    (sum, i) => sum + i.monthlyContribution,
    0
  );

  for (let age = currentAge; age <= 67; age++) {
    const netWorth = propertyValue - mortgageDebt + investmentValue;
    const passiveIncome = annualRent + investmentValue * INVESTMENT_WITHDRAWAL_RATE;

    projections.push({
      age,
      netWorth,
      propertyValue,
      mortgageDebt,
      investmentValue,
      passiveIncome,
      freedomPercentage: (passiveIncome / targetPassiveIncome) * 100,
    });

    propertyValue *= 1 + propertyGrowthRate;
    mortgageDebt = Math.max(0, mortgageDebt * (1 - debtPaydownRate));
    investmentValue = investmentValue * (1 + investmentGrowthRate) + monthlyContributions * 12;
    annualRent *= 1 + rentGrowthRate;
  }

  return projections;
}

export function getNetWorthBreakdown(data: PortfolioData) {
  const propertyEquity = getUserPropertyEquity(data);
  const investmentValue = getInvestmentValue(data);

  return [
    { name: "Property Equity", value: propertyEquity, color: "#60a5fa" },
    { name: "Investments", value: investmentValue, color: "#a78bfa" },
  ].filter((item) => item.value > 0);
}

export function getPassiveIncomeBreakdown(data: PortfolioData) {
  return data.properties.map((property) => {
    const metrics = calculatePropertyMetrics(property);
    return {
      name: property.address.split(",")[0],
      value: metrics.userNetCashFlow * 12,
    };
  });
}

export function getComplianceAlerts(data: PortfolioData, withinDays = 90) {
  const today = new Date();
  const cutoff = new Date(today);
  cutoff.setDate(cutoff.getDate() + withinDays);

  return data.compliance
    .filter((item) => {
      const due = new Date(item.dueDate);
      return due >= today && due <= cutoff;
    })
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
}

export function daysUntil(dateString: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateString);
  due.setHours(0, 0, 0, 0);
  return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function evaluateDecisionOptions(
  inputs: DecisionInputs,
  portfolio?: PortfolioData,
  settings: ProjectionSettings = DEFAULT_PROJECTION_SETTINGS
): DecisionOption[] {
  const {
    availableCash,
    propertyPurchasePrice,
    expectedRent,
    mortgageRate,
    depositPercentage,
  } = inputs;

  const deposit = propertyPurchasePrice * (depositPercentage / 100);
  const loanAmount = propertyPurchasePrice - deposit;
  const monthlyRate = mortgageRate / 100 / 12;
  const numPayments = DEFAULT_MORTGAGE_TERM_YEARS * 12;
  const monthlyMortgage =
    monthlyRate === 0
      ? loanAmount / numPayments
      : (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
        (Math.pow(1 + monthlyRate, numPayments) - 1);

  const effectiveRent = expectedRent * (1 - percentToRate(settings.voidAllowancePercent));
  const managementFee =
    effectiveRent * percentToRate(settings.maintenanceAllowancePercent);
  const propertyNetMonthly = effectiveRent - monthlyMortgage - managementFee;
  const propertyAnnualReturn = propertyNetMonthly * 12;
  const propertyYield = (expectedRent * 12) / propertyPurchasePrice * 100;

  const homeMortgageBalance = portfolio?.home.mortgageBalance ?? 0;
  const paydownAmount = Math.min(availableCash, homeMortgageBalance || availableCash);
  const mortgagePaydownSaving = paydownAmount * (mortgageRate / 100);
  const investGrowth = availableCash * percentToRate(settings.investmentReturnPercent);

  const portfolioMetrics = portfolio
    ? calculateDashboardMetrics(portfolio, settings)
    : null;

  return [
    {
      id: "buy-property",
      label: "Buy Another Property",
      description: `Purchase at ${formatCurrency(propertyPurchasePrice)} with ${depositPercentage}% deposit.`,
      projectedAnnualReturn: propertyAnnualReturn,
      projectedMonthlyCashFlow: propertyNetMonthly,
      riskLevel: "high",
      recommendation: portfolioMetrics
        ? `Gross yield ${formatYield(propertyYield)}. Net cash flow ${formatCurrency(propertyNetMonthly)}/mo. Your portfolio passive income is ${formatCurrency(portfolioMetrics.passiveRentalIncomeAnnual)}/yr today.`
        : `Gross yield ${formatYield(propertyYield)}. Net cash flow ${formatCurrency(propertyNetMonthly)}/mo after mortgage and management.`,
    },
    {
      id: "pay-down-mortgage",
      label: "Pay Down Personal Mortgage",
      description: `Reduce home mortgage by ${formatCurrency(paydownAmount)}${homeMortgageBalance ? ` of ${formatCurrency(homeMortgageBalance)} outstanding` : ""}.`,
      projectedAnnualReturn: mortgagePaydownSaving,
      projectedMonthlyCashFlow: mortgagePaydownSaving / 12,
      riskLevel: "low",
      recommendation: portfolioMetrics
        ? `Guaranteed saving of ${formatCurrency(mortgagePaydownSaving)}/yr at current rate. Your ownership-adjusted debt is ${formatCurrency(portfolioMetrics.totalDebt)} today.`
        : `Guaranteed saving of ${formatCurrency(mortgagePaydownSaving)}/yr at current rate. Improves LTV and reduces risk.`,
    },
    {
      id: "invest-pension-isa",
      label: "Invest in Pension / ISA",
      description: `Deploy ${formatCurrency(availableCash)} into tax-advantaged investments.`,
      projectedAnnualReturn: investGrowth,
      projectedMonthlyCashFlow: 0,
      riskLevel: "medium",
      recommendation: portfolioMetrics
        ? `Projected ${formatCurrency(investGrowth)}/yr at ${formatYield(settings.investmentReturnPercent)} growth. Your net worth is ${formatCurrency(portfolioMetrics.netWorth)} with ${formatCurrency(portfolioMetrics.investmentValue)} already invested.`
        : `Projected ${formatCurrency(investGrowth)}/yr at ${formatYield(settings.investmentReturnPercent)} growth. Builds long-term freedom score without leverage risk.`,
    },
  ];
}

export function getFreedomScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-400";
  if (score >= 50) return "text-amber-400";
  return "text-slate-400";
}

export function getFreedomScoreLabel(score: number): string {
  if (score >= 100) return "Financially Free";
  if (score >= 80) return "Almost There";
  if (score >= 50) return "Building Momentum";
  if (score >= 25) return "Early Stage";
  return "Foundation";
}
