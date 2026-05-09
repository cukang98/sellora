// apps/sollera-api/prisma/seed.ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database…");

  // Categories
  const categoryData = [
    { name: "Produce", slug: "produce" },
    { name: "Electronics", slug: "electronics" },
    { name: "Apparel", slug: "apparel" },
    { name: "Home Goods", slug: "home-goods" },
    { name: "Books", slug: "books" },
  ];

  const categories = await Promise.all(
    categoryData.map((c) =>
      prisma.category.upsert({
        where: { slug: c.slug },
        create: c,
        update: c,
      }),
    ),
  );

  // Users
  const userData = [
    { clerkId: "seed_admin_001", email: "admin@sollera.test", name: "Admin User", role: "admin" },
    { clerkId: "seed_supplier_001", email: "fresh@sollera.test", name: "Fresh Farms Owner", role: "supplier" },
    { clerkId: "seed_supplier_002", email: "artisan@sollera.test", name: "Artisan Goods Owner", role: "supplier" },
    { clerkId: "seed_customer_001", email: "alice@sollera.test", name: "Alice Johnson", role: "customer" },
    { clerkId: "seed_customer_002", email: "bob@sollera.test", name: "Bob Smith", role: "customer" },
  ];

  const users = await Promise.all(
    userData.map((u) =>
      prisma.user.upsert({
        where: { clerkId: u.clerkId },
        create: u,
        update: u,
      }),
    ),
  );

  const supplierUser1 = users.find((u) => u.clerkId === "seed_supplier_001")!;
  const supplierUser2 = users.find((u) => u.clerkId === "seed_supplier_002")!;
  const customer1 = users.find((u) => u.clerkId === "seed_customer_001")!;
  const customer2 = users.find((u) => u.clerkId === "seed_customer_002")!;

  // Suppliers
  const supplier1 = await prisma.supplier.upsert({
    where: { userId: supplierUser1.id },
    create: { userId: supplierUser1.id, companyName: "Fresh Farms Co.", status: "active" },
    update: { companyName: "Fresh Farms Co.", status: "active" },
  });

  const supplier2 = await prisma.supplier.upsert({
    where: { userId: supplierUser2.id },
    create: { userId: supplierUser2.id, companyName: "Artisan Goods", status: "pending" },
    update: { companyName: "Artisan Goods", status: "pending" },
  });

  // Reset products + orders for clean seed
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();

  // Products
  const cat = (slug: string) => categories.find((c) => c.slug === slug)!;

  const productSpecs = [
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Organic Avocado Box (12 ct)", price: 24.99, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Heirloom Tomatoes (2 lb)", price: 8.50, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Fresh Basil Bunch", price: 3.99, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Local Honey Jar", price: 14.00, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Seasonal Berry Mix", price: 12.99, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Organic Mushroom Mix", price: 9.99, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("home-goods").id, name: "Sourdough Starter Kit", price: 16.50, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Cold-Pressed Olive Oil", price: 24.00, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Wildflower Bouquet", price: 18.00, status: "draft" },
    { supplierId: supplier2.id, categoryId: cat("home-goods").id, name: "Handmade Ceramic Mug", price: 22.00, status: "draft" },
    { supplierId: supplier2.id, categoryId: cat("home-goods").id, name: "Hand-Woven Wool Throw", price: 89.00, status: "draft" },
    { supplierId: supplier2.id, categoryId: cat("apparel").id, name: "Linen Apron", price: 38.00, status: "draft" },
    { supplierId: supplier2.id, categoryId: cat("books").id, name: "Pottery Techniques (book)", price: 28.00, status: "draft" },
    { supplierId: supplier2.id, categoryId: cat("electronics").id, name: "Vintage Radio Replica", price: 145.00, status: "draft" },
    { supplierId: supplier1.id, categoryId: cat("home-goods").id, name: "Farm-Fresh Egg Carton", price: 7.50, status: "published" },
  ];

  const products = await Promise.all(
    productSpecs.map((p) =>
      prisma.product.create({
        data: {
          supplierId: p.supplierId,
          categoryId: p.categoryId,
          name: p.name,
          description: null,
          price: p.price,
          status: p.status,
          images: [],
        },
      }),
    ),
  );

  // Orders
  const orderTemplates: { customer: typeof customer1; status: string; items: { idx: number; qty: number }[] }[] = [
    { customer: customer1, status: "completed", items: [{ idx: 0, qty: 2 }, { idx: 4, qty: 1 }] },
    { customer: customer1, status: "shipped", items: [{ idx: 1, qty: 1 }] },
    { customer: customer1, status: "processing", items: [{ idx: 6, qty: 3 }, { idx: 5, qty: 1 }] },
    { customer: customer1, status: "pending", items: [{ idx: 12, qty: 1 }] },
    { customer: customer2, status: "completed", items: [{ idx: 2, qty: 4 }, { idx: 3, qty: 1 }] },
    { customer: customer2, status: "completed", items: [{ idx: 13, qty: 2 }] },
    { customer: customer2, status: "cancelled", items: [{ idx: 6, qty: 1 }] },
    { customer: customer2, status: "shipped", items: [{ idx: 14, qty: 1 }, { idx: 0, qty: 1 }] },
    { customer: customer1, status: "pending", items: [{ idx: 7, qty: 2 }] },
    { customer: customer2, status: "processing", items: [{ idx: 4, qty: 3 }] },
  ];

  for (const o of orderTemplates) {
    const items = o.items.map((i) => ({
      productId: products[i.idx]!.id,
      quantity: i.qty,
      price: Number(products[i.idx]!.price),
    }));
    const total = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    await prisma.order.create({
      data: {
        userId: o.customer.id,
        status: o.status,
        total,
        items: { create: items },
      },
    });
  }

  console.log("Seed complete:", {
    users: users.length,
    suppliers: 2,
    categories: categories.length,
    products: products.length,
    orders: orderTemplates.length,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
