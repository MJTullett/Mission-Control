export type EntityType = "personal" | "murren_estates" | "tullett_estates";

export type MortgageType = "interest_only" | "repayment";

export type InvestmentType = "pension" | "isa" | "gia" | "cash";

export type ComplianceType =
  | "gas_safety"
  | "eicr"
  | "buildings_insurance"
  | "mortgage_expiry"
  | "other";

export interface Entity {
  id: string;
  name: string;
  type: EntityType;
  ownershipPercentage: number;
}

export interface Home {
  address: string;
  currentValuation: number;
  mortgageBalance: number;
  monthlyPayment: number;
}

export interface Property {
  id: string;
  address: string;
  entityId: string;
  ownershipPercentage: number;
  currentValuation: number;
  mortgageBalance: number;
  plannedMortgageBalance?: number;
  monthlyMortgagePayment: number;
  monthlyRent: number;
  managementFeePercent: number;
  complianceDates: ComplianceItem[];
  notes?: string;
  isHome: boolean;
  includeInNetWorth: boolean;
}

export interface Mortgage {
  id: string;
  lender: string;
  propertyId: string;
  balance: number;
  interestRate: number;
  monthlyPayment: number;
  type: MortgageType;
  fixedRateExpiry: string;
  remortgageAlertDate: string;
}

export interface Investment {
  id: string;
  type: InvestmentType;
  name: string;
  currentValue: number;
  monthlyContribution: number;
  projectedGrowthRate: number;
}

export interface ComplianceItem {
  id: string;
  propertyId: string;
  type: ComplianceType;
  label: string;
  dueDate: string;
  notes?: string;
}

export interface Profile {
  currentAge: number;
  targetWorkOptionalAge: number;
  targetPassiveIncome: number;
}

export interface ProjectionSettings {
  propertyGrowthPercent: number;
  rentGrowthPercent: number;
  investmentReturnPercent: number;
  inflationPercent: number;
  mortgageInterestPercent: number;
  maintenanceAllowancePercent: number;
  voidAllowancePercent: number;
}

export interface PortfolioData {
  profile: Profile;
  home: Home;
  entities: Entity[];
  properties: Property[];
  mortgages: Mortgage[];
  investments: Investment[];
  compliance: ComplianceItem[];
}

export interface PropertyMetrics {
  /** Full property figures (before ownership share). */
  equity: number;
  netCashFlow: number;
  grossYield: number;
  ltv: number;
  managementFees: number;
  mortgageBalance: number;
  /** User's economic share (ownership-adjusted). */
  ownershipFactor: number;
  userPropertyValue: number;
  userMortgageDebt: number;
  userEquity: number;
  userRentalIncome: number;
  userManagementFees: number;
  userNetCashFlow: number;
  /** @deprecated Use userEquity */
  effectiveEquity: number;
  /** @deprecated Use userNetCashFlow */
  effectiveNetCashFlow: number;
}

export interface DashboardMetrics {
  netWorth: number;
  propertyEquity: number;
  homeEquity: number;
  totalDebt: number;
  passiveRentalIncome: number;
  passiveRentalIncomeAnnual: number;
  investmentValue: number;
  freedomScore: number;
  freedomProgress: number;
  projectedWorkOptionalAge: number;
  cashFlowMonthly: number;
}

export interface RetirementProjection {
  age: number;
  netWorth: number;
  propertyValue: number;
  mortgageDebt: number;
  investmentValue: number;
  passiveIncome: number;
  freedomPercentage: number;
}

export interface DecisionInputs {
  availableCash: number;
  propertyPurchasePrice: number;
  expectedRent: number;
  mortgageRate: number;
  depositPercentage: number;
}

export interface DecisionOption {
  id: string;
  label: string;
  description: string;
  projectedAnnualReturn: number;
  projectedMonthlyCashFlow: number;
  riskLevel: "low" | "medium" | "high";
  recommendation: string;
}
