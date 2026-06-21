import { redirect } from "next/navigation";
import { Header, MobileHeader } from "@/components/layout/sidebar";
import { ReportsPanel } from "@/components/reports/reports-panel";
import { getSalesStats } from "@/actions/sales";
import { getInventoryStats } from "@/actions/products";
import { auth } from "@/lib/auth";
import { canViewReports } from "@/lib/permissions";

export default async function ReportsPage() {
  const session = await auth();

  if (!canViewReports(session!.user.role)) {
    redirect("/dashboard");
  }

  const [sales, inventory] = await Promise.all([getSalesStats(), getInventoryStats()]);

  return (
    <>
      <Header title="Reports" description="Sales and inventory analytics with CSV export" />
      <MobileHeader title="Reports" />
      <ReportsPanel initialStats={{ sales, inventory }} />
    </>
  );
}
