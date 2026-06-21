import { Header, MobileHeader } from "@/components/layout/sidebar";
import { InventoryManager } from "@/components/inventory/inventory-manager";
import { getProducts, getCategories } from "@/actions/products";
import { auth } from "@/lib/auth";

export default async function InventoryPage() {
  const session = await auth();
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <>
      <Header title="Inventory" description="Manage products, stock levels, and categories" />
      <MobileHeader title="Inventory" />
      <InventoryManager
        initialProducts={products}
        categories={categories}
        userRole={session!.user.role}
      />
    </>
  );
}
