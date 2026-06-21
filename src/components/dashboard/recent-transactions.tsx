import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";

type Transaction = {
  id: string;
  saleNumber: string;
  totalAmount: number;
  createdAt: Date;
  userName: string;
  itemCount: number;
};

export function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
        <CardDescription>Latest sales activity</CardDescription>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">No transactions yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Sale #</th>
                  <th className="pb-3 pr-4 font-medium">Amount</th>
                  <th className="pb-3 pr-4 font-medium hidden sm:table-cell">Items</th>
                  <th className="pb-3 pr-4 font-medium hidden md:table-cell">Staff</th>
                  <th className="pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id} className="border-b border-border/50 last:border-0">
                    <td className="py-3 pr-4 font-mono text-xs">{tx.saleNumber}</td>
                    <td className="py-3 pr-4 font-medium">{formatCurrency(tx.totalAmount)}</td>
                    <td className="py-3 pr-4 hidden sm:table-cell">
                      <Badge variant="secondary">{tx.itemCount}</Badge>
                    </td>
                    <td className="py-3 pr-4 hidden md:table-cell text-muted-foreground">{tx.userName}</td>
                    <td className="py-3 text-muted-foreground">{formatDate(tx.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
