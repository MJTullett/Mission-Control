import type { PortfolioData, Property } from "./types";

export function propertyIncludedInNetWorth(property: Property): boolean {
  return property.includeInNetWorth !== false;
}

export function getNetWorthProperties(data: PortfolioData): Property[] {
  return data.properties.filter(propertyIncludedInNetWorth);
}

export function normalizeProperty(property: Property): Property {
  return {
    ...property,
    isHome: property.isHome ?? false,
    includeInNetWorth: property.includeInNetWorth ?? true,
  };
}

export function normalizePortfolioData(data: PortfolioData): PortfolioData {
  return {
    ...data,
    properties: data.properties.map(normalizeProperty),
  };
}

export function applyExclusiveHomeMarker(
  properties: Property[],
  homePropertyId: string
): Property[] {
  return properties.map((property) => ({
    ...property,
    isHome: property.id === homePropertyId,
  }));
}
