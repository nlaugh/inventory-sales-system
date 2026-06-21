import type { Role } from "@/generated/prisma/client";

export type { Role };

declare module "next-auth" {
  interface User {
    role: Role;
  }

  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: Role;
    };
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: Role;
  }
}

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export type ProductWithCategory = {
  id: string;
  name: string;
  sku: string;
  description: string | null;
  price: number;
  cost: number;
  quantity: number;
  lowStockThreshold: number;
  categoryId: string;
  category: { id: string; name: string };
  createdAt: Date;
  updatedAt: Date;
};

export type SaleWithDetails = {
  id: string;
  saleNumber: string;
  totalAmount: number;
  createdAt: Date;
  user: { id: string; name: string; email: string };
  items: Array<{
    id: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    product: { id: string; name: string; sku: string };
  }>;
};
