"use server";

import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function getAuditLogs(limit = 50) {
  await requireRole(["ADMIN", "MANAGER"]);

  return db.auditLog.findMany({
    take: limit,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
    },
  });
}

export async function getDashboardStats() {
  const { getInventoryStats } = await import("@/actions/products");
  const { getSalesStats, getMonthlySalesData, getRecentTransactions } = await import(
    "@/actions/sales"
  );
  const { getLowStockProducts } = await import("@/actions/products");

  const [inventory, sales, monthlySales, lowStock, recentTransactions] = await Promise.all([
    getInventoryStats(),
    getSalesStats(),
    getMonthlySalesData(),
    getLowStockProducts(),
    getRecentTransactions(),
  ]);

  return {
    inventory,
    sales,
    monthlySales,
    lowStock,
    recentTransactions,
  };
}
