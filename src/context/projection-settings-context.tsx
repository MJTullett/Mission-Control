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
  DEFAULT_PROJECTION_SETTINGS,
  loadProjectionSettings,
  normalizeProjectionSettings,
  saveProjectionSettings,
} from "@/lib/projection-settings-storage";
import type { ProjectionSettings } from "@/lib/types";

interface ProjectionSettingsContextValue {
  settings: ProjectionSettings;
  isHydrated: boolean;
  updateSetting: <K extends keyof ProjectionSettings>(
    key: K,
    value: ProjectionSettings[K]
  ) => void;
  resetToDefaults: () => void;
}

const ProjectionSettingsContext = createContext<ProjectionSettingsContextValue | null>(
  null
);

export function ProjectionSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<ProjectionSettings>(DEFAULT_PROJECTION_SETTINGS);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setSettings(loadProjectionSettings());
    setIsHydrated(true);
  }, []);

  const persist = useCallback((next: ProjectionSettings) => {
    const normalized = normalizeProjectionSettings(next);
    setSettings(normalized);
    saveProjectionSettings(normalized);
  }, []);

  const updateSetting = useCallback(
    <K extends keyof ProjectionSettings>(key: K, value: ProjectionSettings[K]) => {
      setSettings((prev) => {
        const next = normalizeProjectionSettings({ ...prev, [key]: value });
        saveProjectionSettings(next);
        return next;
      });
    },
    []
  );

  const resetToDefaults = useCallback(() => {
    persist(DEFAULT_PROJECTION_SETTINGS);
  }, [persist]);

  const value = useMemo<ProjectionSettingsContextValue>(
    () => ({
      settings,
      isHydrated,
      updateSetting,
      resetToDefaults,
    }),
    [isHydrated, resetToDefaults, settings, updateSetting]
  );

  return (
    <ProjectionSettingsContext.Provider value={value}>
      {children}
    </ProjectionSettingsContext.Provider>
  );
}

export function useProjectionSettings(): ProjectionSettingsContextValue {
  const context = useContext(ProjectionSettingsContext);
  if (!context) {
    throw new Error("useProjectionSettings must be used within ProjectionSettingsProvider");
  }
  return context;
}
