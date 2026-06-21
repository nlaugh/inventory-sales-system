"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Plus, Minus, ShoppingCart } from "lucide-react";
import { createSale } from "@/actions/sales";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Spinner } from "@/components/ui/loading";
import { formatCurrency } from "@/lib/utils";
import type { ProductWithCategory } from "@/types";

type CartItem = {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  maxQuantity: number;
};

export function NewSaleForm({ products }: { products: ProductWithCategory[] }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isPending, startTransition] = useTransition();

  const availableProducts = products.filter(
    (p) => p.quantity > 0 && !cart.some((c) => c.productId === p.id)
  );

  const addToCart = () => {
    const product = products.find((p) => p.id === selectedProductId);
    if (!product) return;

    if (quantity > product.quantity) {
      toast.error(`Only ${product.quantity} units available`);
      return;
    }

    setCart((prev) => [
      ...prev,
      {
        productId: product.id,
        name: product.name,
        sku: product.sku,
        quantity,
        unitPrice: product.price,
        maxQuantity: product.quantity,
      },
    ]);
    setSelectedProductId("");
    setQuantity(1);
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const newQty = item.quantity + delta;
          if (newQty < 1 || newQty > item.maxQuantity) return item;
          return { ...item, quantity: newQty };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const total = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const handleSubmit = () => {
    if (cart.length === 0) {
      toast.error("Add at least one product to the sale");
      return;
    }

    startTransition(async () => {
      const result = await createSale({
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      });

      if (result.success) {
        toast.success(`Sale ${result.data.saleNumber} recorded successfully`);
        setCart([]);
        window.location.href = "/sales";
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Add Items</CardTitle>
          <CardDescription>Select products and quantities to add to this sale</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Product</Label>
            <Select value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)}>
              <option value="">Select a product</option>
              {availableProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku}) — {formatCurrency(p.price)} — {p.quantity} in stock
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Quantity</Label>
            <Input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
            />
          </div>
          <Button onClick={addToCart} disabled={!selectedProductId} className="w-full">
            <Plus className="h-4 w-4" />
            Add to Sale
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Sale Summary
          </CardTitle>
          <CardDescription>{cart.length} item(s) in cart</CardDescription>
        </CardHeader>
        <CardContent>
          {cart.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No items added yet</p>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between rounded-lg border border-border p-3"
                >
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.sku}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.productId, -1)}>
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center text-sm">{item.quantity}</span>
                      <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.productId, 1)}>
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <span className="w-20 text-right text-sm font-medium">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => removeFromCart(item.productId)}>
                      Remove
                    </Button>
                  </div>
                </div>
              ))}

              <div className="border-t border-border pt-4">
                <div className="flex items-center justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
                <Button className="mt-4 w-full" onClick={handleSubmit} disabled={isPending}>
                  {isPending && <Spinner className="h-4 w-4" />}
                  Complete Sale
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
