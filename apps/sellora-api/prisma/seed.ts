// apps/sellora-api/prisma/seed.ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database…");

  // Categories
  const categoryData: { name: string; slug: string; parentSlug?: string }[] = [
    { name: "Produce", slug: "produce" },
    { name: "Fruit", slug: "fruit", parentSlug: "produce" },
    { name: "Vegetables", slug: "vegetables", parentSlug: "produce" },
    { name: "Pantry", slug: "pantry" },
    { name: "Electronics", slug: "electronics" },
    { name: "Apparel", slug: "apparel" },
    { name: "Home Goods", slug: "home-goods" },
    { name: "Kitchen", slug: "kitchen", parentSlug: "home-goods" },
    { name: "Books", slug: "books" },
  ];

  const rootCategories = await Promise.all(
    categoryData
      .filter((category) => !category.parentSlug)
      .map((c) =>
        prisma.category.upsert({
          where: { slug: c.slug },
          create: { name: c.name, slug: c.slug },
          update: { name: c.name, parentId: null },
        }),
      ),
  );

  const categories = [
    ...rootCategories,
    ...(await Promise.all(
      categoryData.filter((category) => category.parentSlug).map((c) => {
        const parent = rootCategories.find((category) => category.slug === c.parentSlug)!;

        return prisma.category.upsert({
          where: { slug: c.slug },
          create: { name: c.name, slug: c.slug, parentId: parent.id },
          update: { name: c.name, parentId: parent.id },
        });
      }),
    )),
  ];
  // Users
  const userData = [
    { clerkId: "seed_admin_001", email: "admin@sellora.test", name: "Admin User", role: "admin" },
    { clerkId: "seed_supplier_001", email: "fresh@sellora.test", name: "Fresh Farms Owner", role: "supplier" },
    { clerkId: "seed_supplier_002", email: "artisan@sellora.test", name: "Artisan Goods Owner", role: "supplier" },
    { clerkId: "seed_customer_001", email: "alice@sellora.test", name: "Alice Johnson", role: "customer" },
    { clerkId: "seed_customer_002", email: "bob@sellora.test", name: "Bob Smith", role: "customer" },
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
    create: {
      userId: supplierUser1.id,
      companyName: "Fresh Farms Co.",
      status: "active",
      profileImageUrl: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854",
      deliveryOptions: ["local-delivery", "standard-shipping"],
      countryCode: "+60",
      contactNumber: "123456789",
    },
    update: {
      companyName: "Fresh Farms Co.",
      status: "active",
      profileImageUrl: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854",
      deliveryOptions: ["local-delivery", "standard-shipping"],
      countryCode: "+60",
      contactNumber: "123456789",
    },
  });

  const supplier2 = await prisma.supplier.upsert({
    where: { userId: supplierUser2.id },
    create: {
      userId: supplierUser2.id,
      companyName: "Artisan Goods",
      status: "pending",
      profileImageUrl: "https://images.unsplash.com/photo-1452860606245-08befc0ff44b",
      deliveryOptions: ["pickup", "standard-shipping"],
      countryCode: "+60",
      contactNumber: "987654321",
    },
    update: {
      companyName: "Artisan Goods",
      status: "pending",
      profileImageUrl: "https://images.unsplash.com/photo-1452860606245-08befc0ff44b",
      deliveryOptions: ["pickup", "standard-shipping"],
      countryCode: "+60",
      contactNumber: "987654321",
    },
  });

  // Reset products + orders for clean seed
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();

  // Products
  const cat = (slug: string) => categories.find((c) => c.slug === slug)!;

  const productSpecs = [
    { supplierId: supplier1.id, categorySlugs: ["produce", "fruit"], name: "Organic Avocado Box (12 ct)", price: 24.99, status: "published", discountType: "percentage", discountValue: 10 },
    { supplierId: supplier1.id, categorySlugs: ["produce", "vegetables"], name: "Heirloom Tomatoes (2 lb)", price: 8.50, status: "published" },
    { supplierId: supplier1.id, categorySlugs: ["produce", "vegetables"], name: "Fresh Basil Bunch", price: 3.99, status: "published" },
    { supplierId: supplier1.id, categorySlugs: ["pantry"], name: "Local Honey Jar", price: 14.00, status: "published" },
    { supplierId: supplier1.id, categorySlugs: ["produce", "fruit"], name: "Seasonal Berry Mix", price: 12.99, status: "published", discountType: "fixed", discountValue: 2 },
    { supplierId: supplier1.id, categorySlugs: ["produce", "vegetables"], name: "Organic Mushroom Mix", price: 9.99, status: "published" },
    { supplierId: supplier1.id, categorySlugs: ["home-goods", "kitchen"], name: "Sourdough Starter Kit", price: 16.50, status: "published" },
    { supplierId: supplier1.id, categorySlugs: ["pantry"], name: "Cold-Pressed Olive Oil", price: 24.00, status: "published" },
    { supplierId: supplier1.id, categorySlugs: ["produce"], name: "Wildflower Bouquet", price: 18.00, status: "draft" },
    { supplierId: supplier2.id, categorySlugs: ["home-goods", "kitchen"], name: "Handmade Ceramic Mug", price: 22.00, status: "draft" },
    { supplierId: supplier2.id, categorySlugs: ["home-goods"], name: "Hand-Woven Wool Throw", price: 89.00, status: "draft" },
    { supplierId: supplier2.id, categorySlugs: ["apparel"], name: "Linen Apron", price: 38.00, status: "draft" },
    { supplierId: supplier2.id, categorySlugs: ["books"], name: "Pottery Techniques (book)", price: 28.00, status: "draft" },
    { supplierId: supplier2.id, categorySlugs: ["electronics"], name: "Vintage Radio Replica", price: 145.00, status: "draft" },
    { supplierId: supplier1.id, categorySlugs: ["home-goods"], name: "Farm-Fresh Egg Carton", price: 7.50, status: "published" },
  ];

  const products = await Promise.all(
    productSpecs.map((p) => {
      const productCategories = p.categorySlugs.map((slug) => cat(slug));
      const slug = p.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      return (
      prisma.product.create({
        data: {
          supplierId: p.supplierId,
          categoryId: productCategories[0]?.id,
          name: p.name,
          slug,
          description: `${p.name} from trusted Sellora suppliers.`,
          price: p.price,
          status: p.status,
          images: [],
          deliveryOptions: ["standard-shipping"],
          seoTitle: `${p.name} | Sellora`,
          seoDescription: `Shop ${p.name} from verified Sellora marketplace suppliers.`,
          discountType: p.discountType,
          discountValue: p.discountValue,
          categories: {
            connect: productCategories.map((category) => ({ id: category.id })),
          },
        },
      })
      );
    }),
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
