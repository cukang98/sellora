"use client";

import { useQuery } from "@tanstack/react-query";
import { ProductGrid } from "@/app/(storefront)/_components/Common/ProductGrid";
import { Container } from "@/app/(storefront)/_components/Common/Container";
import { ProductGridSkeleton } from "@/app/(storefront)/_components/Common/StateSurfaces";
import { SectionBlock } from "@/app/(storefront)/_components/Common/SectionBlock";
import { StorefrontShell } from "@/app/(storefront)/_components/Layout/StorefrontShell";
import { ProductCard } from "@/app/(storefront)/_components/ProductCard";
import { api } from "@/lib/api";
import { normalizeCategory, normalizeProduct } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { CategoryGrid } from "../CategoryGrid";
import { DealRail } from "../DealRail";
import { HeroSection } from "../HeroSection";
import { PromoRail } from "../PromoRail";

export function HomePage() {
  const productsQuery = useQuery({
    queryKey: ["products", "homepage"],
    queryFn: () => api.products.list({ status: "published", pageSize: 24 }),
  });

  const categoriesQuery = useQuery({
    queryKey: ["categories", "homepage"],
    queryFn: () => api.categories.list({ pageSize: 12 }),
  });

  const products = productsQuery.data?.map((product) => normalizeProduct(product)) ?? [];
  const featured = products.slice(0, 10);
  const dailyDeals = products.filter((product) => product.discountLabel).slice(0, 8);
  const dealProducts = dailyDeals.length > 0 ? dailyDeals : products.slice(0, 8);
  const categories = categoriesQuery.data?.map(normalizeCategory) ?? [];
  const heroProduct = products[0];
  const heroSlide = {
    image: heroProduct?.coverImageUrl,
    tagline: heroProduct?.discountLabel ? "Marketplace deal" : "Marketplace",
    title: heroProduct?.name ?? "Supplier-direct marketplace.",
    subtitle:
      heroProduct?.description ||
      "Fresh products from independent suppliers, loaded directly from the live Sellora catalog.",
    primary: { label: "Shop the marketplace", href: routes.products },
    secondary: { label: "Today's deals", href: "/#deals" },
  };
  const heroMini = products.slice(1, 3).map((product) => ({
    label: product.name,
    sub: product.category?.name ?? product.supplier?.companyName ?? "Sellora catalog",
    image: product.coverImageUrl,
    href: routes.product(product.id),
  }));
  const promoTiles = categories.slice(0, 4).map((category) => ({
    title: category.name,
    items: products
      .filter((product) => product.categories.some((item) => item.slug === category.slug))
      .slice(0, 4)
      .map((product) => product.coverImageUrl),
    link: "Shop category",
    href: `${routes.products}?category=${category.slug}`,
  }));

  return (
    <StorefrontShell>
      <HeroSection slide={heroSlide} tiles={heroMini}>
        <PromoRail tiles={promoTiles} />
      </HeroSection>

      <Container>
        <SectionBlock title="Shop by category" action={{ href: routes.products, label: "See all departments" }}>
          <CategoryGrid categories={categories} products={products} />
        </SectionBlock>

        <SectionBlock id="deals" title="Today's deals · Up to 40% off" action={{ href: routes.products, label: "See all deals" }}>
          {productsQuery.isLoading ? <ProductGridSkeleton count={6} /> : <DealRail products={dealProducts} />}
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
