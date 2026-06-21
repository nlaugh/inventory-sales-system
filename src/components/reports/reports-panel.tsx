"use client";

import { useState, useTransition } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { DollarSign, ShoppingBag, Package, AlertTriangle } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

type ReportStats = {
  sales: { totalRevenue: number; totalSales: number; averageSale: number };
  inventory: {
    totalProducts: number;
    totalQuantity: number;
    lowStockCount: number;
    inventoryValue: number;
  };
};

export function ReportsPanel({ initialStats }: { initialStats: ReportStats }) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isPending, startTransition] = useTransition();

  const exportCsv = (type: "sales" | "inventory") => {
    startTransition(() => {
      const params = new URLSearchParams();
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      window.open(`/api/export/${type}?${params.toString()}`, "_blank");
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Date Range Filter</CardTitle>
          <CardDescription>Filter reports and exports by date range</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={initialStats.sales.totalRevenue}
          format="currency"
          icon={DollarSign}
          description="All-time revenue"
        />
        <StatCard
          title="Total Sales"
          value={initialStats.sales.totalSales}
          format="number"
          icon={ShoppingBag}
          description="Completed transactions"
        />
        <StatCard
          title="Inventory Value"
          value={initialStats.inventory.inventoryValue}
          format="currency"
          icon={Package}
          description={`${initialStats.inventory.totalProducts} products`}
        />
        <StatCard
          title="Low Stock Items"
          value={initialStats.inventory.lowStockCount}
          format="number"
          icon={AlertTriangle}
          description="Need reordering"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              Sales Report
            </CardTitle>
            <CardDescription>
              Export sales data including sale number, date, staff, and totals
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-muted/50 p-4 text-sm">
              <p>Average sale value: {formatCurrency(initialStats.sales.averageSale)}</p>
              <p className="mt-1 text-muted-foreground">
                {initialStats.sales.totalSales} transactions recorded
              </p>
            </div>
            <Button onClick={() => exportCsv("sales")} disabled={isPending} className="w-full">
              <Download className="h-4 w-4" />
              Export Sales CSV
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Inventory Report
            </CardTitle>
            <CardDescription>
              Export current inventory with SKU, stock levels, and values
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-muted/50 p-4 text-sm">
              <p>Total units in stock: {initialStats.inventory.totalQuantity}</p>
              <p className="mt-1 text-muted-foreground">
                {initialStats.inventory.lowStockCount} items below threshold
              </p>
            </div>
            <Button onClick={() => exportCsv("inventory")} disabled={isPending} variant="outline" className="w-full">
              <Download className="h-4 w-4" />
              Export Inventory CSV
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
