import "dotenv/config";
import { hash } from "bcryptjs";
import { createDbClient } from "../src/lib/db";

const db = createDbClient();

async function main() {
  console.log("Seeding database...");

  await db.auditLog.deleteMany();
  await db.saleItem.deleteMany();
  await db.sale.deleteMany();
  await db.product.deleteMany();
  await db.category.deleteMany();
  await db.user.deleteMany();

  const [adminPassword, managerPassword, employeePassword] = await Promise.all([
    hash("admin123", 12),
    hash("manager123", 12),
    hash("employee123", 12),
  ]);

  const admin = await db.user.create({
    data: {
      name: "Alex Admin",
      email: "admin@retailflow.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  const manager = await db.user.create({
    data: {
      name: "Maria Manager",
      email: "manager@retailflow.com",
      password: managerPassword,
      role: "MANAGER",
    },
  });

  const employee = await db.user.create({
    data: {
      name: "Jordan Employee",
      email: "employee@retailflow.com",
      password: employeePassword,
      role: "EMPLOYEE",
    },
  });

  const categories = await Promise.all([
    db.category.create({ data: { name: "Electronics", description: "Electronic devices and accessories" } }),
    db.category.create({ data: { name: "Clothing", description: "Apparel and fashion items" } }),
    db.category.create({ data: { name: "Home & Garden", description: "Home improvement and garden supplies" } }),
    db.category.create({ data: { name: "Sports", description: "Sports equipment and activewear" } }),
    db.category.create({ data: { name: "Books", description: "Books and educational materials" } }),
  ]);

  const [electronics, clothing, homeGarden, sports, books] = categories;

  const products = await Promise.all([
    db.product.create({
      data: {
        name: "Wireless Bluetooth Headphones",
        sku: "ELEC-001",
        description: "Premium noise-cancelling wireless headphones",
        price: 149.99,
        cost: 75.0,
        quantity: 45,
        lowStockThreshold: 10,
        categoryId: electronics.id,
      },
    }),
    db.product.create({
      data: {
        name: "USB-C Charging Cable 2m",
        sku: "ELEC-002",
        description: "Durable braided USB-C cable",
        price: 19.99,
        cost: 5.0,
        quantity: 8,
        lowStockThreshold: 15,
        categoryId: electronics.id,
      },
    }),
    db.product.create({
      data: {
        name: "Smart Watch Series X",
        sku: "ELEC-003",
        description: "Fitness tracking smartwatch with heart rate monitor",
        price: 299.99,
        cost: 180.0,
        quantity: 22,
        lowStockThreshold: 5,
        categoryId: electronics.id,
      },
    }),
    db.product.create({
      data: {
        name: "Classic Cotton T-Shirt",
        sku: "CLTH-001",
        description: "100% organic cotton crew neck t-shirt",
        price: 29.99,
        cost: 12.0,
        quantity: 120,
        lowStockThreshold: 20,
        categoryId: clothing.id,
      },
    }),
    db.product.create({
      data: {
        name: "Denim Jeans - Slim Fit",
        sku: "CLTH-002",
        description: "Premium stretch denim jeans",
        price: 79.99,
        cost: 35.0,
        quantity: 3,
        lowStockThreshold: 10,
        categoryId: clothing.id,
      },
    }),
    db.product.create({
      data: {
        name: "Ceramic Plant Pot Set",
        sku: "HOME-001",
        description: "Set of 3 decorative ceramic plant pots",
        price: 34.99,
        cost: 15.0,
        quantity: 30,
        lowStockThreshold: 8,
        categoryId: homeGarden.id,
      },
    }),
    db.product.create({
      data: {
        name: "LED Desk Lamp",
        sku: "HOME-002",
        description: "Adjustable brightness LED desk lamp",
        price: 49.99,
        cost: 22.0,
        quantity: 0,
        lowStockThreshold: 5,
        categoryId: homeGarden.id,
      },
    }),
    db.product.create({
      data: {
        name: "Yoga Mat Premium",
        sku: "SPRT-001",
        description: "Non-slip eco-friendly yoga mat",
        price: 39.99,
        cost: 18.0,
        quantity: 55,
        lowStockThreshold: 12,
        categoryId: sports.id,
      },
    }),
    db.product.create({
      data: {
        name: "Running Shoes Pro",
        sku: "SPRT-002",
        description: "Lightweight running shoes with cushioned sole",
        price: 129.99,
        cost: 65.0,
        quantity: 18,
        lowStockThreshold: 8,
        categoryId: sports.id,
      },
    }),
    db.product.create({
      data: {
        name: "Business Strategy Handbook",
        sku: "BOOK-001",
        description: "Comprehensive guide to modern business strategy",
        price: 24.99,
        cost: 10.0,
        quantity: 40,
        lowStockThreshold: 10,
        categoryId: books.id,
      },
    }),
  ]);

  const now = new Date();
  const salesData = [
    { daysAgo: 1, userId: employee.id, items: [{ product: products[0], qty: 2 }, { product: products[3], qty: 3 }] },
    { daysAgo: 2, userId: manager.id, items: [{ product: products[2], qty: 1 }] },
    { daysAgo: 5, userId: employee.id, items: [{ product: products[7], qty: 2 }, { product: products[8], qty: 1 }] },
    { daysAgo: 10, userId: manager.id, items: [{ product: products[0], qty: 1 }, { product: products[1], qty: 5 }] },
    { daysAgo: 15, userId: employee.id, items: [{ product: products[9], qty: 4 }] },
    { daysAgo: 25, userId: admin.id, items: [{ product: products[5], qty: 2 }] },
    { daysAgo: 35, userId: manager.id, items: [{ product: products[4], qty: 1 }, { product: products[3], qty: 2 }] },
    { daysAgo: 50, userId: employee.id, items: [{ product: products[8], qty: 2 }] },
    { daysAgo: 65, userId: admin.id, items: [{ product: products[2], qty: 1 }, { product: products[0], qty: 1 }] },
    { daysAgo: 80, userId: manager.id, items: [{ product: products[7], qty: 3 }] },
  ];

  for (const [index, saleData] of salesData.entries()) {
    const saleDate = new Date(now);
    saleDate.setDate(saleDate.getDate() - saleData.daysAgo);

    let totalAmount = 0;
    const items = saleData.items.map(({ product, qty }) => {
      const unitPrice = Number(product.price);
      const subtotal = unitPrice * qty;
      totalAmount += subtotal;
      return { productId: product.id, quantity: qty, unitPrice, subtotal };
    });

    await db.sale.create({
      data: {
        saleNumber: `SALE-SEED-${String(index + 1).padStart(3, "0")}`,
        totalAmount,
        userId: saleData.userId,
        createdAt: saleDate,
        items: { create: items },
      },
    });
  }

  for (const saleData of salesData) {
    for (const { product, qty } of saleData.items) {
      await db.product.update({
        where: { id: product.id },
        data: { quantity: { decrement: qty } },
      });
    }
  }

  await db.auditLog.createMany({
    data: [
      {
        action: "CREATE",
        entityType: "Product",
        entityId: products[0].id,
        description: "Seeded initial product catalog",
        userId: admin.id,
      },
      {
        action: "SALE",
        entityType: "Sale",
        entityId: "seed",
        description: "Seeded sample sales data",
        userId: admin.id,
      },
    ],
  });

  console.log("Seed completed successfully!");
  console.log("\nDemo accounts:");
  console.log("  Admin:    admin@retailflow.com / admin123");
  console.log("  Manager:  manager@retailflow.com / manager123");
  console.log("  Employee: employee@retailflow.com / employee123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
