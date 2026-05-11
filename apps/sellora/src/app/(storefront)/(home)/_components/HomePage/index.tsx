"use client";

import { useQuery } from "@tanstack/react-query";
import { ProductGrid } from "@/app/(storefront)/_components/Common/ProductGrid";
import { Container } from "@/app/(storefront)/_components/Common/Container";
import { ProductGridSkeleton } from "@/app/(storefront)/_components/Common/StateSurfaces";
import { SectionBlock } from "@/app/(storefront)/_components/Common/SectionBlock";
import { StorefrontShell } from "@/app/(storefront)/_components/Layout/StorefrontShell";
import { ProductCard } from "@/app/(storefront)/_components/ProductCard";
import { api } from "@/lib/api";
import { editorialProducts, fallbackCategories, normalizeProduct } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { CategoryGrid } from "../CategoryGrid";
import { DealRail } from "../DealRail";
import { HeroSection } from "../HeroSection";
import { PromoRail } from "../PromoRail";

const heroSlide = {
  image:
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=88",
  tagline: "Marketplace · Spring drop",
  title: "Daily essentials, supplier-direct.",
  subtitle:
    "Fresh produce, home goods, apparel and small-batch finds from independent suppliers — delivered fast, priced fair.",
  primary: { label: "Shop the marketplace", href: routes.products },
  secondary: { label: "Today's deals", href: "/#deals" },
};

const heroMini = [
  {
    label: "Fresh produce",
    sub: "From local routes",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=88",
    href: `${routes.products}?category=produce`,
  },
  {
    label: "Home & kitchen",
    sub: "Quiet, useful objects",
    image:
      "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=88",
    href: `${routes.products}?category=home-goods`,
  },
];

const promoTiles = [
  {
    title: "Pick up where you left off",
    items: [
      "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400&q=88",
      "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=400&q=88",
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=88",
      "https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=400&q=88",
    ],
    link: "See more",
  },
  {
    title: "Get ready for the season",
    items: [
      "https://images.unsplash.com/photo-1498579397066-22750a3cb424?auto=format&fit=crop&w=400&q=88",
      "https://images.unsplash.com/photo-1506368083636-6defb67639a7?auto=format&fit=crop&w=400&q=88",
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=88",
      "https://images.unsplash.com/photo-1516594798947-e65505dbb29d?auto=format&fit=crop&w=400&q=88",
    ],
    link: "Shop now",
  },
  {
    title: "Refresh your kitchen",
    items: [
      "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=400&q=88",
      "https://images.unsplash.com/photo-1506368083636-6defb67639a7?auto=format&fit=crop&w=400&q=88",
      "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400&q=88",
      "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=400&q=88",
    ],
    link: "See offers",
  },
  {
    title: "Sign in for personalized picks",
    items: [
      "https://images.unsplash.com/photo-1517093157656-b9eccef91cb1?auto=format&fit=crop&w=400&q=88",
      "https://images.unsplash.com/photo-1498579397066-22750a3cb424?auto=format&fit=crop&w=400&q=88",
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=88",
      "https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=400&q=88",
    ],
    link: "Sign in",
    href: routes.signIn,
  },
];

export function HomePage() {
  const productsQuery = useQuery({
    queryKey: ["products", "homepage"],
    queryFn: () => api.products.list({ status: "published", pageSize: 24 }),
  });

  const categoriesQuery = useQuery({
    queryKey: ["categories", "homepage"],
    queryFn: () => api.categories.list({ pageSize: 12 }),
  });

  const products =
    productsQuery.data?.map((product, index) => normalizeProduct(product, index)) ??
    editorialProducts;

  const featured = products.slice(0, 10);
  const dailyDeals = products.slice(0, 8);
  const categories = categoriesQuery.data?.length ? categoriesQuery.data : fallbackCategories;

  return (
    <StorefrontShell>
      <HeroSection slide={heroSlide} tiles={heroMini}>
        <PromoRail tiles={promoTiles} />
      </HeroSection>

      <Container>
        <SectionBlock title="Shop by category" action={{ href: routes.products, label: "See all departments" }}>
          <CategoryGrid categories={categories} />
        </SectionBlock>

        <SectionBlock id="deals" title="Today's deals · Up to 40% off" action={{ href: routes.products, label: "See all deals" }}>
          {productsQuery.isLoading ? <ProductGridSkeleton count={6} /> : <DealRail products={dailyDeals} />}
        </SectionBlock>

        <SectionBlock title="Featured for you" action={{ href: routes.products, label: "Browse all products" }}>
          {productsQuery.isLoading ? (
            <ProductGridSkeleton count={10} />
          ) : (
            <ProductGrid>
              {featured.map((product, index) => (
                <ProductCard product={product} priority={index < 4} key={product.id} />
              ))}
            </ProductGrid>
          )}
        </SectionBlock>
      </Container>
    </StorefrontShell>
  );
}
