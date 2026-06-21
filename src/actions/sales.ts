"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { canRecordSales } from "@/lib/permissions";
import { createSaleSchema } from "@/lib/validations/sale";
import { generateSaleNumber, decimalToNumber } from "@/lib/utils";
import type { ActionResult, SaleWithDetails } from "@/types";
import type { Prisma } from "@/generated/prisma/client";

function mapSale(sale: {
  id: string;
  saleNumber: string;
  totalAmount: Prisma.Decimal;
  createdAt: Date;
  user: { id: string; name: string; email: string };
  items: Array<{
    id: string;
    quantity: number;
    unitPrice: Prisma.Decimal;
    subtotal: Prisma.Decimal;
    product: { id: string; name: string; sku: string };
  }>;
}): SaleWithDetails {
  return {
    ...sale,
    totalAmount: decimalToNumber(sale.totalAmount),
    items: sale.items.map((item) => ({
      ...item,
      unitPrice: decimalToNumber(item.unitPrice),
      subtotal: decimalToNumber(item.subtotal),
    })),
  };
}

export async function getSales(params?: {
  startDate?: string;
  endDate?: string;
  limit?: number;
}): Promise<SaleWithDetails[]> {
  await requireAuth();

  const where: Prisma.SaleWhereInput = {};

  if (params?.startDate || params?.endDate) {
    where.createdAt = {};
    if (params.startDate) {
      where.createdAt.gte = new Date(params.startDate);
    }
    if (params.endDate) {
      const end = new Date(params.endDate);
      end.setHours(23, 59, 59, 999);
      where.createdAt.lte = end;
    }
  }

  const sales = await db.sale.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, email: true } },
      items: {
        include: {
          product: { select: { id: true, name: true, sku: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: params?.limit,
  });

  return sales.map(mapSale);
}

export async function getSaleById(id: string): Promise<SaleWithDetails | null> {
  await requireAuth();

  const sale = await db.sale.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      items: {
        include: {
          product: { select: { id: true, name: true, sku: true } },
        },
      },
    },
  });

  return sale ? mapSale(sale) : null;
}

export async function createSale(
  input: { items: Array<{ productId: string; quantity: number }> }
): Promise<ActionResult<SaleWithDetails>> {
  const session = await requireAuth();
  if (!canRecordSales(session.user.role)) {
    return { success: false, error: "You do not have permission to record sales" };
  }

  const parsed = createSaleSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const productIds = parsed.data.items.map((i) => i.productId);
  const products = await db.product.findMany({
    where: { id: { in: productIds } },
  });

  if (products.length !== productIds.length) {
    return { success: false, error: "One or more products not found" };
  }

  const productMap = new Map(products.map((p) => [p.id, p]));

  for (const item of parsed.data.items) {
    const product = productMap.get(item.productId)!;
    if (product.quantity < item.quantity) {
      return {
        success: false,
        error: `Insufficient stock for "${product.name}". Available: ${product.quantity}`,
      };
    }
  }

  try {
    const sale = await db.$transaction(async (tx) => {
      let totalAmount = 0;
      const saleItemsData: Array<{
        productId: string;
        quantity: number;
        unitPrice: number;
        subtotal: number;
      }> = [];

      for (const item of parsed.data.items) {
        const product = productMap.get(item.productId)!;
        const unitPrice = decimalToNumber(product.price);
        const subtotal = unitPrice * item.quantity;
        totalAmount += subtotal;

        await tx.product.update({
          where: { id: product.id },
          data: { quantity: { decrement: item.quantity } },
        });

        saleItemsData.push({
          productId: product.id,
          quantity: item.quantity,
          unitPrice,
          subtotal,
        });
      }

      const newSale = await tx.sale.create({
        data: {
          saleNumber: generateSaleNumber(),
          totalAmount,
          userId: session.user.id,
          items: {
            create: saleItemsData,
          },
        },
        include: {
          user: { select: { id: true, name: true, email: true } },
          items: {
            include: {
              product: { select: { id: true, name: true, sku: true } },
            },
          },
        },
      });

      await tx.auditLog.create({
        data: {
          action: "SALE",
          entityType: "Sale",
          entityId: newSale.id,
          description: `Recorded sale ${newSale.saleNumber} for $${totalAmount.toFixed(2)}`,
          userId: session.user.id,
          metadata: { saleNumber: newSale.saleNumber, totalAmount, itemCount: saleItemsData.length },
        },
      });

      return newSale;
    });

    revalidatePath("/sales");
    revalidatePath("/dashboard");
    revalidatePath("/inventory");
    revalidatePath("/reports");

    return { success: true, data: mapSale(sale) };
  } catch {
    return { success: false, error: "Failed to record sale" };
  }
}

export async function getSalesStats(params?: { startDate?: string; endDate?: string }) {
  await requireAuth();

  const where: Prisma.SaleWhereInput = {};

  if (params?.startDate || params?.endDate) {
    where.createdAt = {};
    if (params.startDate) {
      where.createdAt.gte = new Date(params.startDate);
    }
    if (params.endDate) {
      const end = new Date(params.endDate);
      end.setHours(23, 59, 59, 999);
      where.createdAt.lte = end;
    }
  }

  const [aggregate, count] = await Promise.all([
    db.sale.aggregate({
      where,
      _sum: { totalAmount: true },
      _avg: { totalAmount: true },
    }),
    db.sale.count({ where }),
  ]);

  return {
    totalRevenue: decimalToNumber(aggregate._sum.totalAmount ?? 0),
    averageSale: decimalToNumber(aggregate._avg.totalAmount ?? 0),
    totalSales: count,
  };
}

export async function getMonthlySalesData(months = 6) {
  await requireAuth();

  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months + 1);
  startDate.setDate(1);
  startDate.setHours(0, 0, 0, 0);

  const sales = await db.sale.findMany({
    where: { createdAt: { gte: startDate } },
    select: { totalAmount: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  const monthlyMap = new Map<string, { revenue: number; count: number }>();

  for (let i = 0; i < months; i++) {
    const d = new Date();
    d.setMonth(d.getMonth() - (months - 1 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthlyMap.set(key, { revenue: 0, count: 0 });
  }

  for (const sale of sales) {
    const key = `${sale.createdAt.getFullYear()}-${String(sale.createdAt.getMonth() + 1).padStart(2, "0")}`;
    const existing = monthlyMap.get(key);
    if (existing) {
      existing.revenue += decimalToNumber(sale.totalAmount);
      existing.count += 1;
    }
  }

  return Array.from(monthlyMap.entries()).map(([month, data]) => ({
    month,
    label: new Date(`${month}-01`).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    }),
    revenue: data.revenue,
    sales: data.count,
  }));
}

export async function getRecentTransactions(limit = 8) {
  await requireAuth();

  const sales = await db.sale.findMany({
    take: limit,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true } },
      items: { select: { quantity: true } },
    },
  });

  return sales.map((sale) => ({
    id: sale.id,
    saleNumber: sale.saleNumber,
    totalAmount: decimalToNumber(sale.totalAmount),
    createdAt: sale.createdAt,
    userName: sale.user.name,
    itemCount: sale.items.reduce((sum, i) => sum + i.quantity, 0),
  }));
}
