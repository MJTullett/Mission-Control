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
import {
  DASHBOARD_METRIC_IDS,
  loadMetricPrivacyState,
  saveMetricPrivacyState,
  type DashboardMetricId,
  type MetricPrivacyState,
} from "@/lib/metric-privacy-storage";

interface MetricPrivacyContextValue {
  isHydrated: boolean;
  isHidden: (id: DashboardMetricId) => boolean;
  toggle: (id: DashboardMetricId) => void;
  hideAll: () => void;
  showAll: () => void;
  allHidden: boolean;
  anyHidden: boolean;
}

const MetricPrivacyContext = createContext<MetricPrivacyContextValue | null>(null);

function buildAllHiddenState(): MetricPrivacyState {
  return DASHBOARD_METRIC_IDS.reduce<MetricPrivacyState>((acc, id) => {
    acc[id] = true;
    return acc;
  }, {});
}

function buildAllVisibleState(): MetricPrivacyState {
  return {};
}

export function MetricPrivacyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<MetricPrivacyState>({});
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setState(loadMetricPrivacyState());
    setIsHydrated(true);
  }, []);

  const persist = useCallback((next: MetricPrivacyState) => {
    setState(next);
    saveMetricPrivacyState(next);
  }, []);

  const isHidden = useCallback(
    (id: DashboardMetricId) => Boolean(state[id]),
    [state]
  );

  const toggle = useCallback(
    (id: DashboardMetricId) => {
      persist({
        ...state,
        [id]: !state[id],
      });
    },
    [persist, state]
  );

  const hideAll = useCallback(() => {
    persist(buildAllHiddenState());
  }, [persist]);

  const showAll = useCallback(() => {
    persist(buildAllVisibleState());
  }, [persist]);

  const allHidden = DASHBOARD_METRIC_IDS.every((id) => Boolean(state[id]));
  const anyHidden = DASHBOARD_METRIC_IDS.some((id) => Boolean(state[id]));

  const value = useMemo<MetricPrivacyContextValue>(
    () => ({
      isHydrated,
      isHidden,
      toggle,
      hideAll,
      showAll,
      allHidden,
      anyHidden,
    }),
    [allHidden, anyHidden, hideAll, isHidden, isHydrated, showAll, toggle]
  );

  return (
    <MetricPrivacyContext.Provider value={value}>{children}</MetricPrivacyContext.Provider>
  );
}

export function useMetricPrivacy(): MetricPrivacyContextValue {
  const context = useContext(MetricPrivacyContext);
  if (!context) {
    throw new Error("useMetricPrivacy must be used within MetricPrivacyProvider");
  }
  return context;
}
