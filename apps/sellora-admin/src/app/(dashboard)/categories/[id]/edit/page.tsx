"use client";

import { useParams } from "next/navigation";
import { Alert, Card, Skeleton } from "antd";
import { useQuery } from "@tanstack/react-query";
import type { Category } from "@sellora/api-client";
import { categoriesService } from "@/services/categories";
import { PageHeader } from "@/components/page-header";
import { CategoryForm } from "../../_components/category-form";

export default function EditCategoryPage() {
  const params = useParams<{ id: string }>();
  const { data, error, isPending } = useQuery<Category[], Error>({
    queryKey: ["categories"],
    queryFn: () => categoriesService.list(),
  });

  const category = data?.find((item) => item.id === params.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit Category"
        description="Update the label and URL slug for this category"
      />

      {error && <Alert type="error" showIcon message={error.message} />}
      {isPending && (
        <Card>
          <Skeleton active paragraph={{ rows: 4 }} />
        </Card>
      )}
      {!isPending && !category && (
        <Alert type="warning" showIcon message="Category not found" />
      )}
      {category && <CategoryForm category={category} />}
    </div>
  );
}
