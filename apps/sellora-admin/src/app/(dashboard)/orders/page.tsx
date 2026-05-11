"use client";

import { useMemo, useState } from "react";
import { Button, Descriptions, Drawer, Table, Typography } from "antd";
import type { TableColumnsType } from "antd";
import { EyeOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { ordersService } from "@/services/orders";
import type { Order, OrderItem } from "@sellora/api-client";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";
import { FormError } from "@/components/form-controls";

function formatMoney(value: string): string {
  const n = Number(value);

  return Number.isFinite(n) ? `$${n.toFixed(2)}` : value;
}

const itemColumns: TableColumnsType<OrderItem> = [
  {
    title: "Item",
    dataIndex: "productId",
    render: (_value, item) => item.product?.name ?? item.productId,
  },
  {
    title: "Supplier",
    render: (_value, item) => item.product?.supplier?.companyName ?? "-",
  },
  {
    title: "Qty",
    dataIndex: "quantity",
  },
  {
    title: "Price",
    dataIndex: "price",
    render: (value: string) => <Typography.Text code>{formatMoney(value)}</Typography.Text>,
  },
];

export default function OrdersPage() {
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);

  const { data, error, isPending } = useQuery<Order[], Error>({
    queryKey: ["orders"],
    queryFn: () => ordersService.list(),
  });

  const columns = useMemo(
    () => [
      {
        key: "id",
        header: "Order ID",
        render: (item: Order) => <Typography.Text code>{item.id.slice(0, 8)}</Typography.Text>,
      },
      {
        key: "customer",
        header: "Customer",
        render: (item: Order) => (
          <Typography.Text strong>{item.user?.name ?? item.user?.email ?? "-"}</Typography.Text>
        ),
      },
      {
        key: "items",
        header: "Items",
        render: (item: Order) => (
          <Typography.Text code>
            {item.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0}
          </Typography.Text>
        ),
      },
      {
        key: "total",
        header: "Total",
        render: (item: Order) => <Typography.Text code>{formatMoney(item.total)}</Typography.Text>,
      },
      {
        key: "status",
        header: "Status",
        render: (item: Order) => <StatusBadge status={item.status} />,
      },
      {
        key: "date",
        header: "Date",
        render: (item: Order) => new Date(item.createdAt).toISOString().slice(0, 10),
      },
      {
        key: "actions",
        header: "",
        render: (item: Order) => (
          <Button type="link" icon={<EyeOutlined />} onClick={() => setViewingOrder(item)}>
            View
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Orders" description="Track marketplace purchases and fulfillment status" />

      <FormError message={error?.message} />

      {isPending ? (
        <DataTable columns={columns} data={[]} emptyMessage="Loading orders..." />
      ) : (
        <DataTable columns={columns} data={data ?? []} />
      )}

      <Drawer
        title={viewingOrder ? `Order ${viewingOrder.id.slice(0, 8)}` : "Order"}
        open={Boolean(viewingOrder)}
        onClose={() => setViewingOrder(null)}
        size={760}
      >
        {viewingOrder && (
          <div className="space-y-6">
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="Customer">
                {viewingOrder.user?.name ?? viewingOrder.user?.email ?? "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <StatusBadge status={viewingOrder.status} />
              </Descriptions.Item>
              <Descriptions.Item label="Total">{formatMoney(viewingOrder.total)}</Descriptions.Item>
              <Descriptions.Item label="Placed">
                {new Date(viewingOrder.createdAt).toLocaleDateString()}
              </Descriptions.Item>
            </Descriptions>

            <Table<OrderItem>
              columns={itemColumns}
              dataSource={viewingOrder.items ?? []}
              rowKey="id"
              pagination={false}
            />
          </div>
        )}
      </Drawer>
    </div>
  );
}
