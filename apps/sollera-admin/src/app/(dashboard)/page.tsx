"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Users,
  ShoppingCart,
  Truck,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
} from "lucide-react";
import { api } from "@/lib/api/client";
import type { Order, Supplier, User } from "@sollera/api-client";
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
      <span className="font-mono text-sm font-medium text-primary-600">
        {item.id.slice(0, 8)}
      </span>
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
      <span className="font-mono font-medium">
        ${Number(item.total).toFixed(2)}
      </span>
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
    render: (item: Order) =>
      new Date(item.createdAt).toISOString().slice(0, 10),
  },
];

const supplierColumns = [
  {
    key: "name",
    header: "Company",
    render: (item: Supplier) => (
      <span className="font-medium text-slate-900">{item.companyName}</span>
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
    render: (item: Supplier) =>
      new Date(item.createdAt).toISOString().slice(0, 10),
  },
  {
    key: "actions",
    header: "",
    render: () => (
      <div className="flex gap-2">
        <button className="rounded-lg bg-success-50 px-3 py-1.5 text-xs font-medium text-success-600 transition-colors duration-200 hover:bg-success-500 hover:text-white cursor-pointer">
          Approve
        </button>
        <button className="rounded-lg bg-danger-50 px-3 py-1.5 text-xs font-medium text-danger-600 transition-colors duration-200 hover:bg-danger-500 hover:text-white cursor-pointer">
          Reject
        </button>
      </div>
    ),
  },
];

export default function DashboardPage() {
  const ordersQuery = useQuery<Order[], Error>({
    queryKey: ["orders"],
    queryFn: () => api.orders.list(),
  });
  const usersQuery = useQuery<User[], Error>({
    queryKey: ["users"],
    queryFn: () => api.users.list(),
  });
  const suppliersQuery = useQuery<Supplier[], Error>({
    queryKey: ["suppliers"],
    queryFn: () => api.suppliers.list(),
  });

  const orders = ordersQuery.data;
  const users = usersQuery.data;
  const suppliers = suppliersQuery.data;
  const firstError =
    ordersQuery.error ?? usersQuery.error ?? suppliersQuery.error;
  const isInitialLoad =
    ordersQuery.isPending || usersQuery.isPending || suppliersQuery.isPending;

  const totalRevenue = (orders ?? [])
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + Number(o.total), 0);
  const totalOrders = orders?.length ?? 0;
  const activeUsers = users?.length ?? 0;
  const activeSuppliers = (suppliers ?? []).filter(
    (s) => s.status === "active",
  ).length;
  const pendingOrders = (orders ?? []).filter(
    (o) => o.status === "pending",
  ).length;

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
  const pendingSuppliers = (suppliers ?? []).filter(
    (s) => s.status === "pending",
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Overview of your marketplace performance"
      />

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
            <h2 className="text-lg font-semibold text-slate-900">
              Recent Orders
            </h2>
            <a
              href="/orders"
              className="text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700 cursor-pointer"
            >
              View all
            </a>
          </div>
          <DataTable columns={orderColumns} data={recentOrders} />
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Quick Stats</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="rounded-lg bg-warning-50 p-2">
                <Clock className="h-4 w-4 text-warning-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Pending Orders
                </p>
                <p className="text-2xl font-semibold text-slate-900 font-mono">
                  {pendingOrders}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="rounded-lg bg-primary-50 p-2">
                <TrendingUp className="h-4 w-4 text-primary-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Conversion Rate
                </p>
                <p className="text-2xl font-semibold text-slate-900 font-mono">
                  —
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="rounded-lg bg-success-50 p-2">
                <CheckCircle className="h-4 w-4 text-success-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Fulfillment Rate
                </p>
                <p className="text-2xl font-semibold text-slate-900 font-mono">
                  —
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Pending Supplier Approvals
          </h2>
          <a
            href="/suppliers"
            className="text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700 cursor-pointer"
          >
            View all
          </a>
        </div>
        <DataTable columns={supplierColumns} data={pendingSuppliers} />
      </div>
    </div>
  );
}
