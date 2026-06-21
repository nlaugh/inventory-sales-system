import type { Role } from "@/generated/prisma/client";

export function canManageProducts(role: Role) {
  return role === "ADMIN" || role === "MANAGER";
}

export function canDeleteProducts(role: Role) {
  return role === "ADMIN";
}

export function canRecordSales(role: Role) {
  return role === "ADMIN" || role === "MANAGER" || role === "EMPLOYEE";
}

export function canViewReports(role: Role) {
  return role === "ADMIN" || role === "MANAGER";
}

export function canManageCategories(role: Role) {
  return role === "ADMIN" || role === "MANAGER";
}
