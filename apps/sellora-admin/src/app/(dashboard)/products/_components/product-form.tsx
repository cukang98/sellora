"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { App, Button, Card, Divider, Form, Input, InputNumber, Select, Space } from "antd";
import { SaveOutlined } from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Category, Product, Supplier } from "@sellora/api-client";
import { categoriesService } from "@/services/categories";
import { productsService } from "@/services/products";
import { suppliersService } from "@/services/suppliers";
import {
  createExistingImageItems,
  ImageUploadField,
  type ImageUploadItem,
  uploadImageItems,
} from "@/components/image-upload-field";

type ProductFormValues = {
  supplierId: string;
  categoryIds?: string[];
  name: string;
  slug?: string;
  description?: string;
  price: number;
  status: string;
  deliveryOptions?: string[];
  seoTitle?: string;
  seoDescription?: string;
  discountType?: "percentage" | "fixed";
  discountValue?: number;
  discountStartsAt?: string;
  discountEndsAt?: string;
};

type ProductFormProps = {
  product?: Product;
};

const deliveryOptions = ["pickup", "local-delivery", "standard-shipping", "express-shipping"];

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function ProductForm({ product }: ProductFormProps) {
  const [form] = Form.useForm<ProductFormValues>();
  const [imageItems, setImageItems] = useState<ImageUploadItem[]>(
    createExistingImageItems(product?.images ?? []),
  );
  const router = useRouter();
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  const { data: suppliers, isPending: suppliersLoading } = useQuery<Supplier[], Error>({
    queryKey: ["suppliers"],
    queryFn: () => suppliersService.list(),
  });

  const { data: categories, isPending: categoriesLoading } = useQuery<Category[], Error>({
    queryKey: ["categories"],
    queryFn: () => categoriesService.list(),
  });

  useEffect(() => {
    if (product) {
      form.setFieldsValue({
        supplierId: product.supplierId,
        categoryIds:
          product.categories?.map((category) => category.id) ??
          (product.categoryId ? [product.categoryId] : []),
        name: product.name,
        slug: product.slug ?? undefined,
        description: product.description ?? undefined,
        price: Number(product.price),
        status: product.status,
        deliveryOptions: product.deliveryOptions,
        seoTitle: product.seoTitle ?? undefined,
        seoDescription: product.seoDescription ?? undefined,
        discountType: product.discountType ?? undefined,
        discountValue: product.discountValue ? Number(product.discountValue) : undefined,
        discountStartsAt: product.discountStartsAt?.slice(0, 10),
        discountEndsAt: product.discountEndsAt?.slice(0, 10),
      });
      const orderedImages = [
        ...(product.coverImageUrl ? [product.coverImageUrl] : []),
        ...product.images.filter((image) => image !== product.coverImageUrl),
      ];

      setImageItems(createExistingImageItems(orderedImages));
    }
  }, [form, product]);

  useEffect(() => {
    if (!product && suppliers?.[0]?.id) {
      form.setFieldValue("supplierId", suppliers[0].id);
    }
  }, [form, product, suppliers]);

  const saveProduct = useMutation({
    mutationFn: async (values: ProductFormValues) => {
      const uploadedImages = await uploadImageItems(imageItems);
      const payload = {
        name: values.name.trim(),
        slug: values.slug ? slugify(values.slug) : slugify(values.name),
        description: values.description?.trim() || undefined,
        price: values.price,
        categoryIds: values.categoryIds ?? [],
        categoryId: values.categoryIds?.[0],
        images: uploadedImages,
        coverImageUrl: uploadedImages[0],
        deliveryOptions: values.deliveryOptions ?? [],
        seoTitle: values.seoTitle?.trim() || undefined,
        seoDescription: values.seoDescription?.trim() || undefined,
        discountType: values.discountType,
        discountValue: values.discountValue,
        discountStartsAt: values.discountStartsAt || undefined,
        discountEndsAt: values.discountEndsAt || undefined,
      };

      if (product) {
        return productsService.update(product.id, {
          ...payload,
          status: values.status,
        });
      }

      return productsService.create({
        ...payload,
        supplierId: values.supplierId,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      message.success(product ? "Product updated" : "Product created");
      router.push("/products");
    },
    onError: (error) => {
      message.error(error instanceof Error ? error.message : "Failed to save product");
    },
  });

  return (
    <Card>
      <Form<ProductFormValues>
        form={form}
        layout="vertical"
        initialValues={{
          supplierId: "",
          categoryIds: [],
          name: "",
          slug: "",
        description: "",
        price: 0,
          status: "draft",
          deliveryOptions: ["standard-shipping"],
        }}
        onFinish={(values) => saveProduct.mutate(values)}
        onValuesChange={(changed, values) => {
          if ("name" in changed && !values.slug) {
            form.setFieldValue("slug", slugify(changed.name ?? ""));
          }
        }}
      >
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          <Space orientation="vertical" size={16} style={{ width: "100%" }}>
            <Card title="Product basics">
              <div className="grid gap-4 lg:grid-cols-2">
                <Form.Item
                  label="Supplier"
                  name="supplierId"
                  rules={[{ required: true, message: "Select a supplier" }]}
                >
                  <Select
                    disabled={Boolean(product)}
                    loading={suppliersLoading}
                    placeholder="Select supplier"
                    options={(suppliers ?? []).map((supplier) => ({
                      value: supplier.id,
                      label: supplier.companyName,
                    }))}
                  />
                </Form.Item>

                <Form.Item label="Categories" name="categoryIds">
                  <Select
                    mode="multiple"
                    allowClear
                    loading={categoriesLoading}
                    placeholder="Select categories"
                    options={(categories ?? []).map((category) => ({
                      value: category.id,
                      label: category.parent
                        ? `${category.parent.name} / ${category.name}`
                        : category.name,
                    }))}
                  />
                </Form.Item>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <Form.Item
                  label="Name"
                  name="name"
                  rules={[{ required: true, message: "Enter a product name" }]}
                >
                  <Input placeholder="Organic Avocado Box" />
                </Form.Item>

                <Form.Item
                  label="Slug"
                  name="slug"
                  normalize={slugify}
                  tooltip="SEO-friendly URL identifier."
                >
                  <Input placeholder="organic-avocado-box" />
                </Form.Item>
              </div>

              <Form.Item label="Description" name="description">
                <Input.TextArea rows={4} placeholder="Short buyer-facing description" />
              </Form.Item>

              <div className="grid gap-4 lg:grid-cols-2">
                <Form.Item
                  label="Price"
                  name="price"
                  rules={[{ required: true, message: "Enter a price" }]}
                >
                  <InputNumber min={0} step={0.01} precision={2} style={{ width: "100%" }} />
                </Form.Item>

                <Form.Item label="Status" name="status">
                  <Select
                    disabled={!product}
                    options={[
                      { value: "draft", label: "Draft" },
                      { value: "published", label: "Published" },
                      { value: "archived", label: "Archived" },
                    ]}
                  />
                </Form.Item>
              </div>

              <Form.Item label="Delivery options" name="deliveryOptions">
                <Select
                  mode="tags"
                  placeholder="Select or type delivery options"
                  options={deliveryOptions.map((option) => ({ value: option, label: option }))}
                />
              </Form.Item>
            </Card>

            <Card title="SEO">
              <Form.Item label="SEO title" name="seoTitle">
                <Input maxLength={70} placeholder="Organic Avocado Box | Sellora" showCount />
              </Form.Item>

              <Form.Item label="SEO description" name="seoDescription">
                <Input.TextArea
                  rows={3}
                  maxLength={160}
                  placeholder="Short search result description"
                  showCount
                />
              </Form.Item>
            </Card>
          </Space>

          <Space orientation="vertical" size={16} style={{ width: "100%" }}>
            <Card title="Media">
              <ImageUploadField
                value={imageItems}
                disabled={saveProduct.isPending}
                onChange={setImageItems}
                title="Product gallery"
                description="Drop images or click to add. Drag previews to reorder; first image is cover."
              />
            </Card>

            <Card title="Discount">
              <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-1">
                <Form.Item label="Discount type" name="discountType">
                  <Select
                    allowClear
                    placeholder="No discount"
                    options={[
                      { value: "percentage", label: "Percentage" },
                      { value: "fixed", label: "Fixed amount" },
                    ]}
                  />
                </Form.Item>

                <Form.Item label="Discount value" name="discountValue">
                  <InputNumber min={0} step={0.01} precision={2} style={{ width: "100%" }} />
                </Form.Item>
              </div>

              <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-1">
                <Form.Item label="Starts at" name="discountStartsAt">
                  <Input type="date" />
                </Form.Item>

                <Form.Item label="Ends at" name="discountEndsAt">
                  <Input type="date" />
                </Form.Item>
              </div>
            </Card>
          </Space>
        </div>

        <Divider />

        <Space>
          <Button onClick={() => router.push("/products")}>Cancel</Button>
          <Button
            type="primary"
            htmlType="submit"
            icon={<SaveOutlined />}
            loading={saveProduct.isPending}
          >
            {saveProduct.isPending ? "Uploading & Saving..." : product ? "Save Product" : "Create Product"}
          </Button>
        </Space>
      </Form>
    </Card>
  );
}
