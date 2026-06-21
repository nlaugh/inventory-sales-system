import { Header, MobileHeader } from "@/components/layout/sidebar";
import { StatCard } from "@/components/dashboard/stat-card";
import { MonthlySalesChart } from "@/components/dashboard/monthly-sales-chart";
import { LowStockAlerts } from "@/components/dashboard/low-stock-alerts";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { getDashboardStats } from "@/actions/dashboard";
import { Package, DollarSign, ShoppingBag, TrendingUp } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <>
      <Header title="Dashboard" description="Overview of your inventory and sales performance" />
      <MobileHeader title="Dashboard" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Products"
          value={stats.inventory.totalProducts}
          format="number"
          icon={Package}
          description={`${stats.inventory.totalQuantity} units in stock`}
        />
        <StatCard
          title="Total Revenue"
          value={stats.sales.totalRevenue}
          format="currency"
          icon={DollarSign}
          description="All-time revenue"
        />
        <StatCard
          title="Total Sales"
          value={stats.sales.totalSales}
          format="number"
          icon={ShoppingBag}
          description={`Avg ${formatCurrency(stats.sales.averageSale)} per sale`}
        />
        <StatCard
          title="Inventory Value"
          value={stats.inventory.inventoryValue}
          format="currency"
          icon={TrendingUp}
          description={`${stats.inventory.lowStockCount} low stock items`}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <MonthlySalesChart data={stats.monthlySales} />
        <LowStockAlerts items={stats.lowStock} />
      </div>

      <div className="mt-6">
        <RecentTransactions transactions={stats.recentTransactions} />
      </div>
    </>
  );
}
