import Link from "next/link";
import { MobileHeader } from "@/components/layout/sidebar";
import { SalesHistory } from "@/components/sales/sales-history";
import { getSales } from "@/actions/sales";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default async function SalesPage() {
  const sales = await getSales();

  return (
    <>
      <div className="mb-8 hidden items-center justify-between lg:flex">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sales</h1>
          <p className="mt-1 text-sm text-muted-foreground">View sales history and record new transactions</p>
        </div>
        <Button asChild>
          <Link href="/sales/new">
            <Plus className="h-4 w-4" />
            New Sale
          </Link>
        </Button>
      </div>
      <MobileHeader title="Sales" />
      <div className="mb-4 lg:hidden">
        <Button asChild className="w-full">
          <Link href="/sales/new">
            <Plus className="h-4 w-4" />
            New Sale
          </Link>
        </Button>
      </div>
      <SalesHistory sales={sales} />
    </>
  );
}
