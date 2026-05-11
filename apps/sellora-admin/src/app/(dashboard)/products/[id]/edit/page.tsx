"use client";

import { useParams } from "next/navigation";
import { Alert, Card, Skeleton } from "antd";
import { useQuery } from "@tanstack/react-query";
import type { Product } from "@sellora/api-client";
import { productsService } from "@/services/products";
import { PageHeader } from "@/components/page-header";
import { ProductForm } from "../../_components/product-form";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const { data, error, isPending } = useQuery<Product, Error>({
    queryKey: ["products", params.id],
    queryFn: () => productsService.get(params.id),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit Product"
        description="Maintain catalogue quality, pricing, and publication state"
      />

      {error && <Alert type="error" showIcon message={error.message} />}
      {isPending && (
        <Card>
          <Skeleton active paragraph={{ rows: 8 }} />
        </Card>
      )}
      {data && <ProductForm product={data} />}
    </div>
  );
}
