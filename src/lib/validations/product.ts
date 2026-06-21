import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  sku: z.string().min(1, "SKU is required").max(50),
  description: z.string().max(500).optional(),
  price: z.coerce.number().positive("Price must be positive"),
  cost: z.coerce.number().min(0, "Cost cannot be negative").default(0),
  quantity: z.coerce.number().int().min(0, "Quantity cannot be negative"),
  lowStockThreshold: z.coerce
    .number()
    .int()
    .min(0, "Threshold cannot be negative")
    .default(10),
  categoryId: z.string().min(1, "Category is required"),
});

export type ProductInput = z.infer<typeof productSchema>;

export const categorySchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(300).optional(),
});

export type CategoryInput = z.infer<typeof categorySchema>;
