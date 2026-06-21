import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { canViewReports } from "@/lib/permissions";
import { decimalToNumber, formatDate } from "@/lib/utils";

function toCsv(rows: string[][]) {
  return rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
}

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !canViewReports(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  const where: { createdAt?: { gte?: Date; lte?: Date } } = {};
  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      where.createdAt.lte = end;
    }
  }

  const sales = await db.sale.findMany({
    where,
    include: {
      user: { select: { name: true, email: true } },
      items: {
        include: { product: { select: { name: true, sku: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const rows: string[][] = [
    ["Sale Number", "Date", "Staff", "Email", "Items", "Total Amount"],
  ];

  for (const sale of sales) {
    rows.push([
      sale.saleNumber,
      formatDate(sale.createdAt),
      sale.user.name,
      sale.user.email,
      String(sale.items.length),
      decimalToNumber(sale.totalAmount).toFixed(2),
    ]);
  }

  const csv = toCsv(rows);
  const filename = `sales-report-${new Date().toISOString().split("T")[0]}.csv`;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
