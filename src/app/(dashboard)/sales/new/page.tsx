import Link from "next/link";
import { Header, MobileHeader } from "@/components/layout/sidebar";
import { NewSaleForm } from "@/components/sales/new-sale-form";
import { getProducts } from "@/actions/products";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default async function NewSalePage() {
  const products = await getProducts();

  return (
    <>
      <div className="mb-8 hidden items-center gap-4 lg:flex">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/sales">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <Header title="Record Sale" description="Add products and complete the transaction" />
      </div>
      <MobileHeader title="Record Sale" />
      <NewSaleForm products={products.filter((p) => p.quantity > 0)} />
    </>
  );
}
