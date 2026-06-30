import type { ProjectionSettings } from "./types";

export const PROJECTION_SETTINGS_STORAGE_KEY = "mission-control-blank-projection-settings-v1";

export const DEFAULT_PROJECTION_SETTINGS: ProjectionSettings = {
  propertyGrowthPercent: 3,
  rentGrowthPercent: 2.5,
  investmentReturnPercent: 7,
  inflationPercent: 2.5,
  mortgageInterestPercent: 5,
  maintenanceAllowancePercent: 10,
  voidAllowancePercent: 5,
};

export function normalizeProjectionSettings(
  partial?: Partial<ProjectionSettings> | null
): ProjectionSettings {
  return {
    propertyGrowthPercent:
      partial?.propertyGrowthPercent ?? DEFAULT_PROJECTION_SETTINGS.propertyGrowthPercent,
    rentGrowthPercent:
      partial?.rentGrowthPercent ?? DEFAULT_PROJECTION_SETTINGS.rentGrowthPercent,
    investmentReturnPercent:
      partial?.investmentReturnPercent ?? DEFAULT_PROJECTION_SETTINGS.investmentReturnPercent,
    inflationPercent:
      partial?.inflationPercent ?? DEFAULT_PROJECTION_SETTINGS.inflationPercent,
    mortgageInterestPercent:
      partial?.mortgageInterestPercent ?? DEFAULT_PROJECTION_SETTINGS.mortgageInterestPercent,
    maintenanceAllowancePercent:
      partial?.maintenanceAllowancePercent ??
      DEFAULT_PROJECTION_SETTINGS.maintenanceAllowancePercent,
    voidAllowancePercent:
      partial?.voidAllowancePercent ?? DEFAULT_PROJECTION_SETTINGS.voidAllowancePercent,
  };
}

export function loadProjectionSettings(): ProjectionSettings {
  if (typeof window === "undefined") {
    return DEFAULT_PROJECTION_SETTINGS;
  }

  try {
    const stored = localStorage.getItem(PROJECTION_SETTINGS_STORAGE_KEY);
    if (!stored) return DEFAULT_PROJECTION_SETTINGS;
    return normalizeProjectionSettings(JSON.parse(stored) as Partial<ProjectionSettings>);
  } catch {
    return DEFAULT_PROJECTION_SETTINGS;
  }
}

export function saveProjectionSettings(settings: ProjectionSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(PROJECTION_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}

export function percentToRate(percent: number): number {
  return percent / 100;
}
