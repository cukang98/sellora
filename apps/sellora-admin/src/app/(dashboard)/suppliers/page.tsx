"use client";

import { useMemo, useState } from "react";
import { App, Button, Descriptions, Drawer, Space, Typography } from "antd";
import { CheckOutlined, EyeOutlined, PlusOutlined, StopOutlined } from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { suppliersService } from "@/services/suppliers";
import type { Supplier } from "@sellora/api-client";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";
import { FormError } from "@/components/form-controls";

export default function SuppliersPage() {
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const [viewingSupplier, setViewingSupplier] = useState<Supplier | null>(null);

  const { data, error, isPending } = useQuery<Supplier[], Error>({
    queryKey: ["suppliers"],
    queryFn: () => suppliersService.list(),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      suppliersService.updateStatus(id, status),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      message.success("Supplier status updated");
    },
    onError: (statusError) => {
      message.error(
        statusError instanceof Error ? statusError.message : "Failed to update supplier status",
      );
    },
  });

  const columns = useMemo(
    () => [
      {
        key: "company",
        header: "Company",
        render: (item: Supplier) => (
          <div>
            <Typography.Text strong>{item.companyName}</Typography.Text>
            <Typography.Text type="secondary" style={{ display: "block" }}>
              {item.user?.name ?? "-"}
            </Typography.Text>
          </div>
        ),
      },
      {
        key: "email",
        header: "Email",
        render: (item: Supplier) => item.user?.email ?? "-",
      },
      {
        key: "products",
        header: "Products",
        render: (item: Supplier) => (
          <Typography.Text code>{item._count?.products ?? 0}</Typography.Text>
        ),
      },
      {
        key: "status",
        header: "Status",
        render: (item: Supplier) => <StatusBadge status={item.status} />,
      },
      {
        key: "joined",
        header: "Joined",
        render: (item: Supplier) => new Date(item.createdAt).toISOString().slice(0, 10),
      },
      {
        key: "actions",
        header: "",
        render: (item: Supplier) => (
          <Space wrap>
            {item.status === "pending" && (
              <>
                <Button
                  size="small"
                  type="primary"
                  icon={<CheckOutlined />}
                  loading={updateStatus.isPending}
                  onClick={() => updateStatus.mutate({ id: item.id, status: "active" })}
                >
                  Approve
                </Button>
                <Button
                  size="small"
                  danger
                  icon={<StopOutlined />}
                  disabled={updateStatus.isPending}
                  onClick={() => updateStatus.mutate({ id: item.id, status: "rejected" })}
                >
                  Reject
                </Button>
              </>
            )}
            <Button
              size="small"
              type="link"
              icon={<EyeOutlined />}
              onClick={() => setViewingSupplier(item)}
            >
              View
            </Button>
          </Space>
        ),
      },
    ],
    [updateStatus],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers"
        description="Manage marketplace suppliers and approvals"
        action={
          <Button type="primary" icon={<PlusOutlined />} href="/suppliers/invite">
            Invite Supplier
          </Button>
        }
      />

      <FormError message={error?.message ?? updateStatus.error?.message} />

      {isPending ? (
        <DataTable columns={columns} data={[]} emptyMessage="Loading suppliers..." />
      ) : (
        <DataTable columns={columns} data={data ?? []} />
      )}

      <Drawer
        title="Supplier Details"
        open={Boolean(viewingSupplier)}
        onClose={() => setViewingSupplier(null)}
        size={520}
      >
        {viewingSupplier && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Company">{viewingSupplier.companyName}</Descriptions.Item>
            <Descriptions.Item label="Owner">{viewingSupplier.user?.name ?? "-"}</Descriptions.Item>
            <Descriptions.Item label="Email">
              {viewingSupplier.user?.email ?? "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <StatusBadge status={viewingSupplier.status} />
            </Descriptions.Item>
            <Descriptions.Item label="Products">
              {viewingSupplier._count?.products ?? 0}
            </Descriptions.Item>
            <Descriptions.Item label="Joined">
              {new Date(viewingSupplier.createdAt).toLocaleString()}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
}
