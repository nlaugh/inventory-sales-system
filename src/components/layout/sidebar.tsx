"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  LogOut,
  Menu,
  X,
  Warehouse,
} from "lucide-react";
import { useState } from "react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { Role } from "@/generated/prisma/client";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["ADMIN", "MANAGER", "EMPLOYEE"] as Role[] },
  { href: "/inventory", label: "Inventory", icon: Package, roles: ["ADMIN", "MANAGER", "EMPLOYEE"] as Role[] },
  { href: "/sales", label: "Sales", icon: ShoppingCart, roles: ["ADMIN", "MANAGER", "EMPLOYEE"] as Role[] },
  { href: "/reports", label: "Reports", icon: BarChart3, roles: ["ADMIN", "MANAGER"] as Role[] },
];

function SidebarNav({
  user,
  pathname,
  onNavigate,
}: {
  user: { name: string; email: string; role: Role };
  pathname: string;
  onNavigate?: () => void;
}) {
  const filteredNav = navItems.filter((item) => item.roles.includes(user.role));

  return (
    <>
      <div className="flex items-center gap-3 px-4 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Warehouse className="h-5 w-5" />
        </div>
        <div>
          <p className="font-semibold">RetailFlow</p>
          <p className="text-xs text-muted-foreground">Inventory & Sales</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {filteredNav.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <div className="mb-3 rounded-lg bg-muted/50 p-3">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          <p className="mt-1 text-xs capitalize text-primary">{user.role.toLowerCase()}</p>
        </div>
        <Button
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    </>
  );
}

export function Sidebar({ user }: { user: { name: string; email: string; role: Role } }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <div className="fixed left-0 top-0 z-40 flex h-16 w-full items-center justify-between border-b border-border bg-card px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <Warehouse className="h-5 w-5 text-primary" />
          <span className="font-semibold">RetailFlow</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-full w-64 flex-col border-r border-border bg-card transition-transform lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarNav user={user} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
      </aside>
    </>
  );
}

export function Header({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-8 hidden items-center justify-between lg:flex">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      <ThemeToggle />
    </div>
  );
}

export function MobileHeader({ title }: { title: string }) {
  return (
    <div className="mb-6 lg:hidden">
      <h1 className="text-xl font-bold">{title}</h1>
    </div>
  );
}
