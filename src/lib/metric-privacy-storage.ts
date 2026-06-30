export const METRIC_PRIVACY_STORAGE_KEY = "mission-control-blank-metric-privacy-v1";

export const DASHBOARD_METRIC_IDS = [
  "net-worth",
  "property-equity",
  "total-debt",
  "investment-value",
  "passive-rental-income",
  "freedom-score",
  "fi-progress",
  "work-optional-age",
] as const;

export type DashboardMetricId = (typeof DASHBOARD_METRIC_IDS)[number];

export type MetricPrivacyState = Partial<Record<DashboardMetricId, boolean>>;

export function loadMetricPrivacyState(): MetricPrivacyState {
  if (typeof window === "undefined") return {};

  try {
    const stored = localStorage.getItem(METRIC_PRIVACY_STORAGE_KEY);
    if (!stored) return {};
    const parsed = JSON.parse(stored) as MetricPrivacyState;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveMetricPrivacyState(state: MetricPrivacyState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(METRIC_PRIVACY_STORAGE_KEY, JSON.stringify(state));
}

export const METRIC_MASK = {
  currency: "£••••••",
  generic: "••••••",
} as const;

export type MetricMaskType = keyof typeof METRIC_MASK;
