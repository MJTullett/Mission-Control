import type { PortfolioData } from "./types";

export function getEntityName(data: PortfolioData, entityId: string): string {
  return data.entities.find((e) => e.id === entityId)?.name ?? "Unknown";
}

export function getPropertyAddress(data: PortfolioData, propertyId: string): string {
  if (propertyId === "home") return data.home.address;
  return data.properties.find((p) => p.id === propertyId)?.address ?? "Unknown";
}

export function getComplianceForProperty(data: PortfolioData, propertyId: string) {
  return data.compliance.filter((item) => item.propertyId === propertyId);
}
