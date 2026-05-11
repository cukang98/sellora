"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Button, Card, Space, Typography } from "antd";
import { CheckOutlined, ClockCircleOutlined, RiseOutlined, StopOutlined } from "@ant-design/icons";
import {
  Users,
  ShoppingCart,
  Truck,
  DollarSign,
  CheckCircle,
} from "lucide-react";
import { ordersService } from "@/services/orders";
import { suppliersService } from "@/services/suppliers";
import { usersService } from "@/services/users";
import type { Order, Supplier, User } from "@sellora/api-client";
import { StatCard } from "@/components/stat-card";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";

function formatMoney(value: number): string {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const orderColumns = [
  {
    key: "id",
    header: "Order ID",
    render: (item: Order) => (
      <Typography.Text code>{item.id.slice(0, 8)}</Typography.Text>
    ),
  },
  {
    key: "customer",
    header: "Customer",
    render: (item: Order) => item.user?.name ?? item.user?.email ?? "—",
  },
  {
    key: "total",
    header: "Total",
    render: (item: Order) => (
      <Typography.Text code>${Number(item.total).toFixed(2)}</Typography.Text>
    ),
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
];

const supplierColumns = [
  {
    key: "name",
    header: "Company",
    render: (item: Supplier) => (
      <Typography.Text strong>{item.companyName}</Typography.Text>
    ),
  },
  {
    key: "email",
    header: "Email",
    render: (item: Supplier) => item.user?.email ?? "—",
  },
  {
    key: "date",
    header: "Applied",
    render: (item: Supplier) => new Date(item.createdAt).toISOString().slice(0, 10),
  },
  {
    key: "actions",
    header: "",
    render: () => (
      <Space>
        <Button size="small" type="primary" icon={<CheckOutlined />}>
          Approve
        </Button>
        <Button size="small" danger icon={<StopOutlined />}>
          Reject
        </Button>
      </Space>
    ),
  },
];

export default function DashboardPage() {
  const ordersQuery = useQuery<Order[], Error>({
    queryKey: ["orders"],
    queryFn: () => ordersService.list(),
  });
  const usersQuery = useQuery<User[], Error>({
    queryKey: ["users"],
    queryFn: () => usersService.list(),
  });
  const suppliersQuery = useQuery<Supplier[], Error>({
    queryKey: ["suppliers"],
    queryFn: () => suppliersService.list(),
  });

  const orders = ordersQuery.data;
  const users = usersQuery.data;
  const suppliers = suppliersQuery.data;
  const firstError = ordersQuery.error ?? usersQuery.error ?? suppliersQuery.error;
  const isInitialLoad = ordersQuery.isPending || usersQuery.isPending || suppliersQuery.isPending;

  const totalRevenue = (orders ?? [])
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + Number(o.total), 0);
  const totalOrders = orders?.length ?? 0;
  const activeUsers = users?.length ?? 0;
  const activeSuppliers = (suppliers ?? []).filter((s) => s.status === "active").length;
  const pendingOrders = (orders ?? []).filter((o) => o.status === "pending").length;

  const stats = [
    {
      title: "Total Revenue",
      value: formatMoney(totalRevenue),
      change: "—",
      trend: "up" as const,
      icon: DollarSign,
      iconColor: "text-success-600",
      iconBg: "bg-success-50",
    },
    {
      title: "Total Orders",
      value: String(totalOrders),
      change: "—",
      trend: "up" as const,
      icon: ShoppingCart,
      iconColor: "text-primary-600",
      iconBg: "bg-primary-50",
    },
    {
      title: "Active Users",
      value: String(activeUsers),
      change: "—",
      trend: "up" as const,
      icon: Users,
      iconColor: "text-primary-600",
      iconBg: "bg-primary-100",
    },
    {
      title: "Active Suppliers",
      value: String(activeSuppliers),
      change: "—",
      trend: "up" as const,
      icon: Truck,
      iconColor: "text-warning-600",
      iconBg: "bg-warning-50",
    },
  ];

  const recentOrders = (orders ?? []).slice(0, 5);
  const pendingSuppliers = (suppliers ?? []).filter((s) => s.status === "pending");

  return (
    <div className="space-y-8">
      <PageHeader title="Dashboard" description="Overview of your marketplace performance" />

      {firstError && (
        <div className="rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">
          {firstError.message ?? "Failed to load dashboard data"}
        </div>
      )}

      {isInitialLoad ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-slate-400">
          Loading…
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-4">
        <div className="space-y-2 xl:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Recent Orders</h2>
            <Link href="/orders">
              View all
            </Link>
          </div>
          <DataTable columns={orderColumns} data={recentOrders} />
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Quick Stats</h2>
          <div className="space-y-3">
            <Card>
              <Space>
                <ClockCircleOutlined style={{ color: "#a86718" }} />
                <div>
                  <Typography.Text>Pending Orders</Typography.Text>
                  <Typography.Title level={3} style={{ margin: 0 }}>
                    {pendingOrders}
                  </Typography.Title>
                </div>
              </Space>
            </Card>
            <Card>
              <Space>
                <RiseOutlined style={{ color: "#8b5a2b" }} />
                <div>
                  <Typography.Text>Conversion Rate</Typography.Text>
                  <Typography.Title level={3} style={{ margin: 0 }}>
                    —
                  </Typography.Title>
                </div>
              </Space>
            </Card>
            <Card>
              <Space>
                <CheckCircle className="h-4 w-4 text-success-600" />
                <div>
                  <Typography.Text>Fulfillment Rate</Typography.Text>
                  <Typography.Title level={3} style={{ margin: 0 }}>
                    —
                  </Typography.Title>
                </div>
              </Space>
            </Card>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Pending Supplier Approvals</h2>
          <Link href="/suppliers">
            View all
          </Link>
        </div>
        <DataTable columns={supplierColumns} data={pendingSuppliers} />
      </div>
    </div>
  );
}
