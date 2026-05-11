"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Container } from "@/app/(storefront)/_components/Common/Container";
import { ProductGrid } from "@/app/(storefront)/_components/Common/ProductGrid";
import { EmptyState, ErrorState, ProductGridSkeleton } from "@/app/(storefront)/_components/Common/StateSurfaces";
import { StorefrontShell } from "@/app/(storefront)/_components/Layout/StorefrontShell";
import { api } from "@/lib/api";
import { editorialProducts, fallbackCategories, filterProducts, normalizeProduct } from "@/lib/catalog";
import { FilterSidebar } from "../FilterSidebar";
import { ListingHero } from "../ListingHero";
import { ListingToolbar } from "../ListingToolbar";
import { ProductCard } from "@/app/(storefront)/_components/ProductCard";
import styles from "./index.module.css";

export function ProductListingPage() {
  const searchParams = useSearchParams();
  const [category, setCategory] = useState(searchParams.get("category") ?? "all");
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [sort, setSort] = useState("featured");

  useEffect(() => {
    setCategory(searchParams.get("category") ?? "all");
    setQuery(searchParams.get("q") ?? "");
  }, [searchParams]);

  const productsQuery = useQuery({
    queryKey: ["products", "listing"],
    queryFn: () => api.products.list({ status: "published", pageSize: 48 }),
  });

  const categoriesQuery = useQuery({
    queryKey: ["categories", "listing"],
    queryFn: () => api.categories.list({ pageSize: 50 }),
  });

  const products = useMemo(() => {
    const source =
      productsQuery.data?.map((product, index) => normalizeProduct(product, index)) ??
      editorialProducts;
    const filtered = filterProducts(source, category, query);

    if (sort === "price-asc") {
      return [...filtered].sort((a, b) => a.price - b.price);
    }

    if (sort === "price-desc") {
      return [...filtered].sort((a, b) => b.price - a.price);
    }

    return filtered;
  }, [category, productsQuery.data, query, sort]);

  const categories = [
    fallbackCategories[0]!,
    ...(categoriesQuery.data?.length ? categoriesQuery.data : fallbackCategories.slice(1)),
  ];

  return (
    <StorefrontShell>
      <Container>
        <ListingHero query={query} onQueryChange={setQuery} />

        <div className={styles.shell}>
          <FilterSidebar categories={categories} selectedCategory={category} onCategoryChange={setCategory} />

          <div className={styles.main}>
            <ListingToolbar count={products.length} query={query} sort={sort} onSortChange={setSort} />

            {productsQuery.isLoading ? <ProductGridSkeleton count={10} /> : null}

            {productsQuery.isError ? (
              <ErrorState
                title="Couldn't reach the catalog"
                description="Showing fallback items while the product API is offline."
                onRetry={() => productsQuery.refetch()}
              />
            ) : null}

            {!productsQuery.isLoading && products.length === 0 ? (
              <EmptyState
                title="No results"
                description="Try a different keyword or clear filters to see the full catalog."
                actionLabel="Reset filters"
                onAction={() => {
                  setCategory("all");
                  setQuery("");
                }}
              />
            ) : null}

            {!productsQuery.isLoading && products.length > 0 ? (
              <ProductGrid>
                {products.map((product, index) => (
                  <ProductCard product={product} priority={index < 5} key={product.id} />
                ))}
              </ProductGrid>
            ) : null}
          </div>
        </div>
      </Container>
    </StorefrontShell>
  );
}
