import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { canViewReports } from "@/lib/permissions";
import { decimalToNumber } from "@/lib/utils";

function toCsv(rows: string[][]) {
  return rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
}

export async function GET() {
  const session = await auth();
  if (!session?.user || !canViewReports(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await db.product.findMany({
    include: { category: { select: { name: true } } },
    orderBy: { name: "asc" },
  });

  const rows: string[][] = [
    [
      "Name",
      "SKU",
      "Category",
      "Price",
      "Cost",
      "Quantity",
      "Low Stock Threshold",
      "Stock Value",
      "Status",
    ],
  ];

  for (const product of products) {
    const price = decimalToNumber(product.price);
    const cost = decimalToNumber(product.cost);
    const stockValue = price * product.quantity;
    const status =
      product.quantity === 0
        ? "Out of Stock"
        : product.quantity <= product.lowStockThreshold
          ? "Low Stock"
          : "In Stock";

    rows.push([
      product.name,
      product.sku,
      product.category.name,
      price.toFixed(2),
      cost.toFixed(2),
      String(product.quantity),
      String(product.lowStockThreshold),
      stockValue.toFixed(2),
      status,
    ]);
  }

  const csv = toCsv(rows);
  const filename = `inventory-report-${new Date().toISOString().split("T")[0]}.csv`;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
