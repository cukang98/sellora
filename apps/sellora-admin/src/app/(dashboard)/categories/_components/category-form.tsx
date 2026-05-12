"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { App, Button, Card, Form, Input, Select, Space } from "antd";
import { SaveOutlined } from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Category } from "@sellora/api-client";
import { categoriesService } from "@/services/categories";

type CategoryFormValues = {
  name: string;
  slug: string;
  parentId?: string;
};

type CategoryFormProps = {
  category?: Category;
};

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function CategoryForm({ category }: CategoryFormProps) {
  const [form] = Form.useForm<CategoryFormValues>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  const { data: categories, isPending: categoriesLoading } = useQuery<Category[], Error>({
    queryKey: ["categories"],
    queryFn: () => categoriesService.list(),
  });

  useEffect(() => {
    if (category) {
      form.setFieldsValue({
        name: category.name,
        slug: category.slug,
        parentId: category.parentId ?? undefined,
      });
    }
  }, [category, form]);

  const saveCategory = useMutation({
    mutationFn: (values: CategoryFormValues) => {
      const payload = {
        name: values.name.trim(),
        slug: slugify(values.slug),
        parentId: values.parentId || undefined,
      };

      if (category) {
        return categoriesService.update(category.id, payload);
      }

      return categoriesService.create(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["categories"] });
      message.success(category ? "Category updated" : "Category created");
      router.push("/categories");
    },
    onError: (error) => {
      message.error(error instanceof Error ? error.message : "Failed to save category");
    },
  });

  return (
    <Card>
      <Form<CategoryFormValues>
        form={form}
        layout="vertical"
        initialValues={{ name: "", slug: "", parentId: undefined }}
        onFinish={(values) => saveCategory.mutate(values)}
        onValuesChange={(changed, values) => {
          if ("name" in changed && !values.slug) {
            form.setFieldValue("slug", slugify(changed.name ?? ""));
          }
        }}
      >
        <Form.Item
          label="Name"
          name="name"
          rules={[{ required: true, message: "Enter a category name" }]}
        >
          <Input placeholder="Fresh Produce" />
        </Form.Item>

        <Form.Item
          label="Slug"
          name="slug"
          normalize={slugify}
          rules={[{ required: true, message: "Enter a category slug" }]}
          tooltip="Stable URL-safe identifier for storefront browsing."
        >
          <Input placeholder="fresh-produce" />
        </Form.Item>

        <Form.Item
          label="Parent category"
          name="parentId"
          tooltip="Optional. Only one child level is supported."
        >
          <Select
            allowClear
            loading={categoriesLoading}
            placeholder="Top-level category"
            options={(categories ?? [])
              .filter((item) => !item.parentId && item.id !== category?.id)
              .map((item) => ({ value: item.id, label: item.name }))}
          />
        </Form.Item>

        <Space>
          <Button onClick={() => router.push("/categories")}>Cancel</Button>
          <Button
            type="primary"
            htmlType="submit"
            icon={<SaveOutlined />}
            loading={saveCategory.isPending}
          >
            {category ? "Save Category" : "Create Category"}
          </Button>
        </Space>
      </Form>
    </Card>
  );
}
