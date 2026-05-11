"use client";

import Link from "next/link";
import { App, Button, Card, Popconfirm, Space, Statistic, Typography } from "antd";
import { EditOutlined, PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { categoriesService } from "@/services/categories";
import type { Category } from "@sellora/api-client";
import { PageHeader } from "@/components/page-header";
import { FormError } from "@/components/form-controls";

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  const { data, error, isPending } = useQuery<Category[], Error>({
    queryKey: ["categories"],
    queryFn: () => categoriesService.list(),
  });

  const deleteCategory = useMutation({
    mutationFn: (id: string) => categoriesService.delete(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["categories"] });
      message.success("Category deleted");
    },
    onError: (deleteError) => {
      message.error(
        deleteError instanceof Error ? deleteError.message : "Failed to delete category",
      );
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Organize products into clear marketplace groups"
        action={
          <Button type="primary" icon={<PlusOutlined />} href="/categories/new">
            Add Category
          </Button>
        }
      />

      <FormError message={error?.message} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {isPending
          ? Array.from({ length: 6 }).map((_, index) => (
              <Card key={index} loading style={{ minHeight: 168 }} />
            ))
          : (data ?? []).map((category) => {
              const productCount = category._count?.products ?? 0;

              return (
                <Card
                  key={category.id}
                  hoverable
                  actions={[
                    <Link key="edit" href={`/categories/${category.id}/edit`}>
                      <EditOutlined /> Edit
                    </Link>,
                    <Popconfirm
                      key="delete"
                      title="Delete category?"
                      description="Products linked to this category may block deletion."
                      okText="Delete"
                      okButtonProps={{ danger: true, loading: deleteCategory.isPending }}
                      onConfirm={() => deleteCategory.mutate(category.id)}
                    >
                      <Typography.Link type="danger">
                        <DeleteOutlined /> Delete
                      </Typography.Link>
                    </Popconfirm>,
                  ]}
                >
                  <Space direction="vertical" size={10} style={{ width: "100%" }}>
                    <div>
                      <Typography.Title level={4} style={{ margin: 0 }}>
                        {category.name}
                      </Typography.Title>
                      <Typography.Text code>/{category.slug}</Typography.Text>
                    </div>
                    <Statistic title="Products" value={productCount} />
                  </Space>
                </Card>
              );
            })}
      </div>
    </div>
  );
}
