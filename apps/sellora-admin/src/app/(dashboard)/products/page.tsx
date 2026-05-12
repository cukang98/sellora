"use client";

import Link from "next/link";
import { Avatar, Button, Space, Tag, Typography } from "antd";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { productsService } from "@/services/products";
import type { Product } from "@sellora/api-client";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";
import { FormError } from "@/components/form-controls";

function formatPrice(price: string): string {
  const n = Number(price);

  return Number.isFinite(n) ? `$${n.toFixed(2)}` : price;
}

function getDiscountLabel(product: Product): string | null {
  if (!product.discountType || !product.discountValue) {
    return null;
  }

  const value = Number(product.discountValue);

  if (!Number.isFinite(value) || value <= 0) {
    return null;
  }

  return product.discountType === "percentage" ? `${value}% off` : `$${value.toFixed(2)} off`;
}

function getDiscountedPrice(product: Product): string | null {
  if (!product.discountType || !product.discountValue) {
    return null;
  }

  const price = Number(product.price);
  const discountValue = Number(product.discountValue);

  if (!Number.isFinite(price) || !Number.isFinite(discountValue) || discountValue <= 0) {
    return null;
  }

  const discountedPrice =
    product.discountType === "percentage" ? price * (1 - discountValue / 100) : price - discountValue;

  return `$${Math.max(discountedPrice, 0).toFixed(2)}`;
}

export default function ProductsPage() {
  const { data, error, isPending } = useQuery<Product[], Error>({
    queryKey: ["products"],
    queryFn: () => productsService.list(),
  });

  const columns = useMemo(
    () => [
      {
        key: "name",
        header: "Product",
        render: (item: Product) => (
          <Space size={12}>
            <Avatar
              shape="square"
              size={44}
              src={item.coverImageUrl ?? item.images[0]}
              style={{ backgroundColor: "#f4e2c3", color: "#8b5a2b" }}
            >
              IMG
            </Avatar>
            <div>
              <Typography.Text strong>{item.name}</Typography.Text>
              <Typography.Text type="secondary" style={{ display: "block" }}>
                {item.supplier?.companyName ?? "-"}
              </Typography.Text>
            </div>
          </Space>
        ),
      },
      {
        key: "categories",
        header: "Categories",
        render: (item: Product) => {
          const categories = item.categories?.length ? item.categories : item.category ? [item.category] : [];

          return categories.length > 0 ? (
            <Space wrap size={4}>
              {categories.map((category) => (
                <Tag key={category.slug}>{category.name}</Tag>
              ))}
            </Space>
          ) : (
            "-"
          );
        },
      },
      {
        key: "price",
        header: "Price",
        render: (item: Product) => {
          const discountedPrice = getDiscountedPrice(item);

          return (
            <Space direction="vertical" size={0}>
              <Typography.Text code delete={Boolean(discountedPrice)}>
                {formatPrice(item.price)}
              </Typography.Text>
              {discountedPrice && <Typography.Text strong>{discountedPrice}</Typography.Text>}
            </Space>
          );
        },
      },
      {
        key: "status",
        header: "Status",
        render: (item: Product) => <StatusBadge status={item.status} />,
      },
      {
        key: "discount",
        header: "Discount",
        render: (item: Product) => {
          const label = getDiscountLabel(item);

          return label ? <Tag color="green">{label}</Tag> : "-";
        },
      },
      {
        key: "actions",
        header: "",
        render: (item: Product) => (
          <Link href={`/products/${item.id}/edit`}>
            <EditOutlined /> Edit
          </Link>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Manage marketplace listings and publication state"
        action={
          <Button type="primary" icon={<PlusOutlined />} href="/products/new">
            Add Product
          </Button>
        }
      />

      <FormError message={error?.message} />

      {isPending ? (
        <DataTable columns={columns} data={[]} emptyMessage="Loading products..." />
      ) : (
        <DataTable columns={columns} data={data ?? []} />
      )}
    </div>
  );
}
