import { cn, formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  className,
  format = "text",
}: {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  trend?: { value: string; positive?: boolean };
  className?: string;
  format?: "currency" | "number" | "text";
}) {
  const displayValue =
    typeof value === "number"
      ? format === "currency"
        ? formatCurrency(value)
        : format === "number"
          ? value.toLocaleString()
          : value
      : value;

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="rounded-lg bg-primary/10 p-2">
          <Icon className="h-4 w-4 text-primary" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{displayValue}</div>
        {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
        {trend && (
          <p className={cn("mt-1 text-xs", trend.positive ? "text-emerald-600" : "text-muted-foreground")}>
            {trend.value}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
