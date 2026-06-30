"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { generateId } from "@/lib/id";
import { defaultPortfolioData } from "@/lib/mock-data";
import {
  getComplianceForProperty,
  getEntityName,
  getPropertyAddress,
} from "@/lib/portfolio-helpers";
import {
  applyExclusiveHomeMarker,
  normalizeProperty,
} from "@/lib/property-helpers";
import {
  portfolioRepository,
  type PortfolioRepository,
} from "@/lib/repositories/portfolio-repository";
import type {
  ComplianceItem,
  Entity,
  Investment,
  Mortgage,
  PortfolioData,
  Property,
} from "@/lib/types";
import type { ComplianceFormValues } from "@/components/forms/compliance-form";
import type { EntityFormValues } from "@/components/forms/entity-form";
import type { InvestmentFormValues } from "@/components/forms/investment-form";
import type { MortgageFormValues } from "@/components/forms/mortgage-form";
import type { PropertyFormValues } from "@/components/forms/property-form";

interface PortfolioContextValue {
  data: PortfolioData;
  isHydrated: boolean;
  getEntityName: (entityId: string) => string;
  getPropertyAddress: (propertyId: string) => string;
  getComplianceForProperty: (propertyId: string) => ComplianceItem[];
  addProperty: (values: PropertyFormValues) => void;
  updateProperty: (id: string, values: PropertyFormValues) => void;
  deleteProperty: (id: string) => void;
  addMortgage: (values: MortgageFormValues) => void;
  updateMortgage: (id: string, values: MortgageFormValues) => void;
  deleteMortgage: (id: string) => void;
  addInvestment: (values: InvestmentFormValues) => void;
  updateInvestment: (id: string, values: InvestmentFormValues) => void;
  deleteInvestment: (id: string) => void;
  addEntity: (values: EntityFormValues) => void;
  updateEntity: (id: string, values: EntityFormValues) => void;
  deleteEntity: (id: string) => { success: boolean; error?: string };
  addCompliance: (values: ComplianceFormValues) => void;
  updateCompliance: (id: string, values: ComplianceFormValues) => void;
  deleteCompliance: (id: string) => void;
  updateTargetPassiveIncome: (value: number) => void;
  resetToDefaults: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function syncPropertyComplianceDates(
  properties: Property[],
  compliance: ComplianceItem[]
): Property[] {
  return properties.map((property) => ({
    ...property,
    complianceDates: compliance.filter((item) => item.propertyId === property.id),
  }));
}

interface PortfolioProviderProps {
  children: ReactNode;
  repository?: PortfolioRepository;
}

export function PortfolioProvider({
  children,
  repository = portfolioRepository,
}: PortfolioProviderProps) {
  const [data, setData] = useState<PortfolioData>(defaultPortfolioData);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setData(repository.load());
    setIsHydrated(true);
  }, [repository]);

  const persist = useCallback(
    (updater: (prev: PortfolioData) => PortfolioData) => {
      setData((prev) => {
        const next = updater(prev);
        repository.save(next);
        return next;
      });
    },
    [repository]
  );

  const addProperty = useCallback(
    (values: PropertyFormValues) => {
      const property = normalizeProperty({
        id: generateId("prop"),
        ...values,
        complianceDates: [],
      });
      persist((prev) => {
        let properties = [...prev.properties, property];
        if (property.isHome) {
          properties = applyExclusiveHomeMarker(properties, property.id);
        }
        return { ...prev, properties };
      });
    },
    [persist]
  );

  const updateProperty = useCallback(
    (id: string, values: PropertyFormValues) => {
      persist((prev) => {
        let properties = prev.properties.map((p) =>
          p.id === id
            ? normalizeProperty({
                ...p,
                ...values,
                complianceDates: getComplianceForProperty(prev, id),
              })
            : p
        );
        if (values.isHome) {
          properties = applyExclusiveHomeMarker(properties, id);
        }
        return { ...prev, properties };
      });
    },
    [persist]
  );

  const deleteProperty = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        properties: prev.properties.filter((p) => p.id !== id),
        mortgages: prev.mortgages.filter((m) => m.propertyId !== id),
        compliance: prev.compliance.filter((c) => c.propertyId !== id),
      }));
    },
    [persist]
  );

  const addMortgage = useCallback(
    (values: MortgageFormValues) => {
      const mortgage: Mortgage = { id: generateId("mort"), ...values };
      persist((prev) => ({
        ...prev,
        mortgages: [...prev.mortgages, mortgage],
      }));
    },
    [persist]
  );

  const updateMortgage = useCallback(
    (id: string, values: MortgageFormValues) => {
      persist((prev) => ({
        ...prev,
        mortgages: prev.mortgages.map((m) => (m.id === id ? { ...m, ...values } : m)),
      }));
    },
    [persist]
  );

  const deleteMortgage = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        mortgages: prev.mortgages.filter((m) => m.id !== id),
      }));
    },
    [persist]
  );

  const addInvestment = useCallback(
    (values: InvestmentFormValues) => {
      const investment: Investment = { id: generateId("inv"), ...values };
      persist((prev) => ({
        ...prev,
        investments: [...prev.investments, investment],
      }));
    },
    [persist]
  );

  const updateInvestment = useCallback(
    (id: string, values: InvestmentFormValues) => {
      persist((prev) => ({
        ...prev,
        investments: prev.investments.map((i) =>
          i.id === id ? { ...i, ...values } : i
        ),
      }));
    },
    [persist]
  );

  const deleteInvestment = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        investments: prev.investments.filter((i) => i.id !== id),
      }));
    },
    [persist]
  );

  const addEntity = useCallback(
    (values: EntityFormValues) => {
      const entity: Entity = { id: generateId("entity"), ...values };
      persist((prev) => ({
        ...prev,
        entities: [...prev.entities, entity],
      }));
    },
    [persist]
  );

  const updateEntity = useCallback(
    (id: string, values: EntityFormValues) => {
      persist((prev) => ({
        ...prev,
        entities: prev.entities.map((e) => (e.id === id ? { ...e, ...values } : e)),
      }));
    },
    [persist]
  );

  const deleteEntity = useCallback(
    (id: string): { success: boolean; error?: string } => {
      let result: { success: boolean; error?: string } = { success: true };
      persist((prev) => {
        const linkedProperties = prev.properties.filter((p) => p.entityId === id);
        if (linkedProperties.length > 0) {
          result = {
            success: false,
            error: `Cannot delete — ${linkedProperties.length} propert${linkedProperties.length === 1 ? "y is" : "ies are"} linked to this entity.`,
          };
          return prev;
        }
        return {
          ...prev,
          entities: prev.entities.filter((e) => e.id !== id),
        };
      });
      return result;
    },
    [persist]
  );

  const addCompliance = useCallback(
    (values: ComplianceFormValues) => {
      const item: ComplianceItem = { id: generateId("comp"), ...values };
      persist((prev) => {
        const compliance = [...prev.compliance, item];
        return {
          ...prev,
          compliance,
          properties: syncPropertyComplianceDates(prev.properties, compliance),
        };
      });
    },
    [persist]
  );

  const updateCompliance = useCallback(
    (id: string, values: ComplianceFormValues) => {
      persist((prev) => {
        const compliance = prev.compliance.map((c) =>
          c.id === id ? { ...c, ...values } : c
        );
        return {
          ...prev,
          compliance,
          properties: syncPropertyComplianceDates(prev.properties, compliance),
        };
      });
    },
    [persist]
  );

  const deleteCompliance = useCallback(
    (id: string) => {
      persist((prev) => {
        const compliance = prev.compliance.filter((c) => c.id !== id);
        return {
          ...prev,
          compliance,
          properties: syncPropertyComplianceDates(prev.properties, compliance),
        };
      });
    },
    [persist]
  );

  const updateTargetPassiveIncome = useCallback(
    (value: number) => {
      persist((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          targetPassiveIncome: value,
        },
      }));
    },
    [persist]
  );

  const resetToDefaults = useCallback(() => {
    repository.reset();
    setData(defaultPortfolioData);
  }, [repository]);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      data,
      isHydrated,
      getEntityName: (entityId) => getEntityName(data, entityId),
      getPropertyAddress: (propertyId) => getPropertyAddress(data, propertyId),
      getComplianceForProperty: (propertyId) => getComplianceForProperty(data, propertyId),
      addProperty,
      updateProperty,
      deleteProperty,
      addMortgage,
      updateMortgage,
      deleteMortgage,
      addInvestment,
      updateInvestment,
      deleteInvestment,
      addEntity,
      updateEntity,
      deleteEntity,
      addCompliance,
      updateCompliance,
      deleteCompliance,
      updateTargetPassiveIncome,
      resetToDefaults,
    }),
    [
      data,
      isHydrated,
      addProperty,
      updateProperty,
      deleteProperty,
      addMortgage,
      updateMortgage,
      deleteMortgage,
      addInvestment,
      updateInvestment,
      deleteInvestment,
      addEntity,
      updateEntity,
      deleteEntity,
      addCompliance,
      updateCompliance,
      deleteCompliance,
      updateTargetPassiveIncome,
      resetToDefaults,
    ]
  );

  return (
    <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error("usePortfolio must be used within PortfolioProvider");
  }
  return context;
}
