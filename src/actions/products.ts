"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { canManageProducts, canDeleteProducts, canManageCategories } from "@/lib/permissions";
import { productSchema, categorySchema } from "@/lib/validations/product";
import { decimalToNumber } from "@/lib/utils";
import type { ActionResult, ProductWithCategory } from "@/types";
import type { Prisma } from "@/generated/prisma/client";

async function createAuditLog(
  action: "CREATE" | "UPDATE" | "DELETE",
  entityType: string,
  entityId: string,
  description: string,
  userId: string,
  metadata?: Prisma.InputJsonValue
) {
  await db.auditLog.create({
    data: { action, entityType, entityId, description, userId, metadata },
  });
}

function mapProduct(product: {
  id: string;
  name: string;
  sku: string;
  description: string | null;
  price: Prisma.Decimal;
  cost: Prisma.Decimal;
  quantity: number;
  lowStockThreshold: number;
  categoryId: string;
  category: { id: string; name: string };
  createdAt: Date;
  updatedAt: Date;
}): ProductWithCategory {
  return {
    ...product,
    price: decimalToNumber(product.price),
    cost: decimalToNumber(product.cost),
  };
}

export async function getProducts(params?: {
  search?: string;
  categoryId?: string;
}): Promise<ProductWithCategory[]> {
  await requireAuth();

  const where: Prisma.ProductWhereInput = {};

  if (params?.search) {
    where.OR = [
      { name: { contains: params.search, mode: "insensitive" } },
      { sku: { contains: params.search, mode: "insensitive" } },
    ];
  }

  if (params?.categoryId) {
    where.categoryId = params.categoryId;
  }

  const products = await db.product.findMany({
    where,
    include: { category: { select: { id: true, name: true } } },
    orderBy: { updatedAt: "desc" },
  });

  return products.map(mapProduct);
}

export async function getProductById(id: string): Promise<ProductWithCategory | null> {
  await requireAuth();

  const product = await db.product.findUnique({
    where: { id },
    include: { category: { select: { id: true, name: true } } },
  });

  return product ? mapProduct(product) : null;
}

export async function createProduct(
  formData: FormData
): Promise<ActionResult<ProductWithCategory>> {
  const session = await requireAuth();
  if (!canManageProducts(session.user.role)) {
    return { success: false, error: "You do not have permission to create products" };
  }

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    sku: formData.get("sku"),
    description: formData.get("description") || undefined,
    price: formData.get("price"),
    cost: formData.get("cost") || 0,
    quantity: formData.get("quantity"),
    lowStockThreshold: formData.get("lowStockThreshold") || 10,
    categoryId: formData.get("categoryId"),
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const existing = await db.product.findUnique({ where: { sku: parsed.data.sku } });
  if (existing) {
    return { success: false, error: "A product with this SKU already exists" };
  }

  try {
    const product = await db.product.create({
      data: parsed.data,
      include: { category: { select: { id: true, name: true } } },
    });

    await createAuditLog(
      "CREATE",
      "Product",
      product.id,
      `Created product "${product.name}" (${product.sku})`,
      session.user.id,
      { sku: product.sku, quantity: product.quantity }
    );

    revalidatePath("/inventory");
    revalidatePath("/dashboard");
    revalidatePath("/reports");

    return { success: true, data: mapProduct(product) };
  } catch {
    return { success: false, error: "Failed to create product" };
  }
}

export async function updateProduct(
  id: string,
  formData: FormData
): Promise<ActionResult<ProductWithCategory>> {
  const session = await requireAuth();
  if (!canManageProducts(session.user.role)) {
    return { success: false, error: "You do not have permission to update products" };
  }

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    sku: formData.get("sku"),
    description: formData.get("description") || undefined,
    price: formData.get("price"),
    cost: formData.get("cost") || 0,
    quantity: formData.get("quantity"),
    lowStockThreshold: formData.get("lowStockThreshold") || 10,
    categoryId: formData.get("categoryId"),
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const existing = await db.product.findFirst({
    where: { sku: parsed.data.sku, NOT: { id } },
  });
  if (existing) {
    return { success: false, error: "A product with this SKU already exists" };
  }

  try {
    const product = await db.product.update({
      where: { id },
      data: parsed.data,
      include: { category: { select: { id: true, name: true } } },
    });

    await createAuditLog(
      "UPDATE",
      "Product",
      product.id,
      `Updated product "${product.name}" (${product.sku})`,
      session.user.id
    );

    revalidatePath("/inventory");
    revalidatePath("/dashboard");
    revalidatePath("/reports");

    return { success: true, data: mapProduct(product) };
  } catch {
    return { success: false, error: "Failed to update product" };
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const session = await requireAuth();
  if (!canDeleteProducts(session.user.role)) {
    return { success: false, error: "Only admins can delete products" };
  }

  try {
    const product = await db.product.delete({ where: { id } });

    await createAuditLog(
      "DELETE",
      "Product",
      id,
      `Deleted product "${product.name}" (${product.sku})`,
      session.user.id
    );

    revalidatePath("/inventory");
    revalidatePath("/dashboard");
    revalidatePath("/reports");

    return { success: true, data: undefined };
  } catch {
    return { success: false, error: "Cannot delete product with existing sales records" };
  }
}

export async function getCategories() {
  await requireAuth();
  return db.category.findMany({ orderBy: { name: "asc" } });
}

export async function createCategory(
  formData: FormData
): Promise<ActionResult<{ id: string; name: string }>> {
  const session = await requireAuth();
  if (!canManageCategories(session.user.role)) {
    return { success: false, error: "You do not have permission to create categories" };
  }

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const category = await db.category.create({ data: parsed.data });

    await createAuditLog(
      "CREATE",
      "Category",
      category.id,
      `Created category "${category.name}"`,
      session.user.id
    );

    revalidatePath("/inventory");
    return { success: true, data: { id: category.id, name: category.name } };
  } catch {
    return { success: false, error: "Category already exists or could not be created" };
  }
}

export async function getLowStockProducts(limit = 5) {
  await requireAuth();

  const products = await db.$queryRaw<
    Array<{
      id: string;
      name: string;
      sku: string;
      quantity: number;
      lowStockThreshold: number;
      category_name: string;
    }>
  >`
    SELECT p.id, p.name, p.sku, p.quantity, p."lowStockThreshold", c.name as category_name
    FROM "Product" p
    JOIN "Category" c ON p."categoryId" = c.id
    WHERE p.quantity <= p."lowStockThreshold"
    ORDER BY p.quantity ASC
    LIMIT ${limit}
  `;

  return products.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    quantity: p.quantity,
    lowStockThreshold: p.lowStockThreshold,
    category: p.category_name,
  }));
}

export async function getInventoryStats() {
  await requireAuth();

  const [totalProducts, totalQuantity, lowStockResult, categories] = await Promise.all([
    db.product.count(),
    db.product.aggregate({ _sum: { quantity: true } }),
    db.$queryRaw<[{ count: number }]>`
      SELECT COUNT(*)::int as count FROM "Product" WHERE quantity <= "lowStockThreshold"
    `,
    db.category.count(),
  ]);

  const lowStockCount = lowStockResult[0]?.count ?? 0;

  const products = await db.product.findMany({
    select: { price: true, cost: true, quantity: true },
  });

  const inventoryValue = products.reduce(
    (sum, p) => sum + decimalToNumber(p.price) * p.quantity,
    0
  );
  const inventoryCost = products.reduce(
    (sum, p) => sum + decimalToNumber(p.cost) * p.quantity,
    0
  );

  return {
    totalProducts,
    totalQuantity: totalQuantity._sum.quantity ?? 0,
    lowStockCount,
    categoryCount: categories,
    inventoryValue,
    inventoryCost,
  };
}
