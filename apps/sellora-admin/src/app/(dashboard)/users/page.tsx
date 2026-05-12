"use client";

import { useMemo, useState } from "react";
import { Button, Descriptions, Drawer, Segmented, Space, Tag, Typography } from "antd";
import { EyeOutlined, PlusOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { usersService } from "@/services/users";
import type { User } from "@sellora/api-client";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";
import { FormError } from "@/components/form-controls";

export default function UsersPage() {
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [roleFilter, setRoleFilter] = useState("all");

  const { data, error, isPending } = useQuery<User[], Error>({
    queryKey: ["users"],
    queryFn: () => usersService.list(),
  });

  const columns = useMemo(
    () => [
      {
        key: "name",
        header: "Name",
        render: (item: User) => (
          <div>
            <Typography.Text strong>{item.name ?? "-"}</Typography.Text>
            <Typography.Text type="secondary" style={{ display: "block" }}>
              {item.email}
            </Typography.Text>
          </div>
        ),
      },
      {
        key: "role",
        header: "Role",
        render: (item: User) => <Tag color="geekblue">{item.role}</Tag>,
      },
      {
        key: "status",
        header: "Status",
        render: () => <StatusBadge status="active" />,
      },
      {
        key: "joined",
        header: "Joined",
        render: (item: User) => new Date(item.createdAt).toISOString().slice(0, 10),
      },
      {
        key: "actions",
        header: "",
        render: (item: User) => (
          <Button type="link" icon={<EyeOutlined />} onClick={() => setViewingUser(item)}>
            View
          </Button>
        ),
      },
    ],
    [],
  );

  const filteredUsers = useMemo(() => {
    const users = data ?? [];

    if (roleFilter === "all") {
      return users;
    }

    return users.filter((user) => user.role === roleFilter);
  }, [data, roleFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Manage registered marketplace accounts"
        action={
          <Button type="primary" icon={<PlusOutlined />} href="/users/new">
            Add User
          </Button>
        }
      />

      <FormError message={error?.message} />

      <Segmented
        value={roleFilter}
        onChange={(value) => setRoleFilter(String(value))}
        options={[
          { label: `All (${data?.length ?? 0})`, value: "all" },
          {
            label: `Admins (${(data ?? []).filter((user) => user.role === "admin").length})`,
            value: "admin",
          },
          {
            label: `Suppliers (${(data ?? []).filter((user) => user.role === "supplier").length})`,
            value: "supplier",
          },
          {
            label: `Customers (${(data ?? []).filter((user) => user.role === "customer").length})`,
            value: "customer",
          },
        ]}
      />

      {isPending ? (
        <DataTable columns={columns} data={[]} emptyMessage="Loading users..." />
      ) : (
        <DataTable columns={columns} data={filteredUsers} />
      )}

      <Drawer
        title="User Details"
        open={Boolean(viewingUser)}
        onClose={() => setViewingUser(null)}
        size={520}
      >
        {viewingUser && (
          <Space orientation="vertical" size={18} style={{ width: "100%" }}>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Name">{viewingUser.name ?? "-"}</Descriptions.Item>
              <Descriptions.Item label="Email">{viewingUser.email}</Descriptions.Item>
              <Descriptions.Item label="Role">{viewingUser.role}</Descriptions.Item>
              <Descriptions.Item label="Status">active</Descriptions.Item>
              <Descriptions.Item label="Clerk ID">
                <Typography.Text copyable>{viewingUser.clerkId}</Typography.Text>
              </Descriptions.Item>
              <Descriptions.Item label="Joined">
                {new Date(viewingUser.createdAt).toLocaleString()}
              </Descriptions.Item>
            </Descriptions>
          </Space>
        )}
      </Drawer>
    </div>
  );
}
