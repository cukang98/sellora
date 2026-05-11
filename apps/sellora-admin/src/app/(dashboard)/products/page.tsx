"use client";

import Link from "next/link";
import { Avatar, Button, Space, Typography } from "antd";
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
              src={item.images[0]}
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
        key: "category",
        header: "Category",
        render: (item: Product) => item.category?.name ?? "-",
      },
      {
        key: "price",
        header: "Price",
        render: (item: Product) => (
          <Typography.Text code>{formatPrice(item.price)}</Typography.Text>
        ),
      },
      {
        key: "status",
        header: "Status",
        render: (item: Product) => <StatusBadge status={item.status} />,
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
