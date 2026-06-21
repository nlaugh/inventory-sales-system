import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { SaleWithDetails } from "@/types";

export function SalesHistory({ sales }: { sales: SaleWithDetails[] }) {
  if (sales.length === 0) {
    return (
      <Card>
        <CardContent className="py-16 text-center text-muted-foreground">
          No sales recorded yet.{" "}
          <Link href="/sales/new" className="text-primary hover:underline">
            Record your first sale
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-left">
                <th className="p-4 font-medium">Sale #</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium hidden sm:table-cell">Staff</th>
                <th className="p-4 font-medium">Items</th>
                <th className="p-4 font-medium text-right">Total</th>
                <th className="p-4 font-medium text-right">Details</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr key={sale.id} className="border-b border-border/50 last:border-0">
                  <td className="p-4 font-mono text-xs">{sale.saleNumber}</td>
                  <td className="p-4 text-muted-foreground">{formatDate(sale.createdAt)}</td>
                  <td className="p-4 hidden sm:table-cell">{sale.user.name}</td>
                  <td className="p-4">
                    <Badge variant="secondary">{sale.items.length}</Badge>
                  </td>
                  <td className="p-4 text-right font-medium">{formatCurrency(sale.totalAmount)}</td>
                  <td className="p-4 text-right">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/sales/${sale.id}`}>View</Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
