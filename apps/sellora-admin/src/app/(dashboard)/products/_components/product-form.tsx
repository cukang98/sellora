"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  App,
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Typography,
} from "antd";
import { SaveOutlined } from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Category, Product, Supplier } from "@sellora/api-client";
import { categoriesService } from "@/services/categories";
import { productsService } from "@/services/products";
import { suppliersService } from "@/services/suppliers";
import { ProductImageUploader } from "@/components/product-image-uploader";

type ProductFormValues = {
  supplierId: string;
  categoryId?: string;
  name: string;
  description?: string;
  price: number;
  status: string;
};

type ProductFormProps = {
  product?: Product;
};

export function ProductForm({ product }: ProductFormProps) {
  const [form] = Form.useForm<ProductFormValues>();
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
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
        categoryId: product.categoryId ?? undefined,
        name: product.name,
        description: product.description ?? undefined,
        price: Number(product.price),
        status: product.status,
      });
      setImages(product.images);
    }
  }, [form, product]);

  useEffect(() => {
    if (!product && suppliers?.[0]?.id) {
      form.setFieldValue("supplierId", suppliers[0].id);
    }
  }, [form, product, suppliers]);

  const saveProduct = useMutation({
    mutationFn: (values: ProductFormValues) => {
      const payload = {
        name: values.name.trim(),
        description: values.description?.trim() || undefined,
        price: values.price,
        categoryId: values.categoryId || undefined,
        images,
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
          categoryId: undefined,
          name: "",
          description: "",
          price: 0,
          status: "draft",
        }}
        onFinish={(values) => {
          if (!isUploadingImages) {
            saveProduct.mutate(values);
          }
        }}
      >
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

          <Form.Item label="Category" name="categoryId">
            <Select
              allowClear
              loading={categoriesLoading}
              placeholder="Uncategorized"
              options={(categories ?? []).map((category) => ({
                value: category.id,
                label: category.name,
              }))}
            />
          </Form.Item>
        </div>

        <Form.Item
          label="Name"
          name="name"
          rules={[{ required: true, message: "Enter a product name" }]}
        >
          <Input placeholder="Organic Avocado Box" />
        </Form.Item>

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

        <Space direction="vertical" size={8} style={{ width: "100%", marginBottom: 24 }}>
          <div>
            <Typography.Text strong>Product images</Typography.Text>
            <Typography.Text type="secondary" style={{ display: "block" }}>
              Uploaded files and imported URLs are stored as cloud URLs.
            </Typography.Text>
          </div>
          <ProductImageUploader
            value={images}
            disabled={saveProduct.isPending}
            onUploadingChange={setIsUploadingImages}
            onChange={setImages}
          />
        </Space>

        <Space>
          <Button onClick={() => router.push("/products")}>Cancel</Button>
          <Button
            type="primary"
            htmlType="submit"
            icon={<SaveOutlined />}
            loading={saveProduct.isPending || isUploadingImages}
          >
            {isUploadingImages
              ? "Uploading..."
              : product
                ? "Save Product"
                : "Create Product"}
          </Button>
        </Space>
      </Form>
    </Card>
  );
}
