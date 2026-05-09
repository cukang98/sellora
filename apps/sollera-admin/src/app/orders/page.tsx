"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import type { Order } from "@sollera/api-client";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";

function formatMoney(value: string): string {
  const n = Number(value);
  return Number.isFinite(n) ? `$${n.toFixed(2)}` : value;
}

const columns = [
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
    render: (item: Order) => (
      <span className="font-medium text-slate-900">
        {item.user?.name ?? item.user?.email ?? "—"}
      </span>
    ),
  },
  {
    key: "items",
    header: "Items",
    render: (item: Order) => (
      <span className="font-mono">
        {item.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0}
      </span>
    ),
  },
  {
    key: "total",
    header: "Total",
    render: (item: Order) => (
      <span className="font-mono font-medium">{formatMoney(item.total)}</span>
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
  {
    key: "actions",
    header: "",
    render: () => (
      <button className="text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700 cursor-pointer">
        View
      </button>
    ),
  },
];

export default function OrdersPage() {
  const { data, error, isPending } = useQuery<Order[], Error>({
    queryKey: ["orders"],
    queryFn: () => api.orders.list(),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Track and manage all marketplace orders"
      />

      {error && (
        <div className="rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">
          {error.message ?? "Failed to load orders"}
        </div>
      )}

      {isPending ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-slate-400">
          Loading…
        </div>
      ) : (
        <DataTable columns={columns} data={data ?? []} />
      )}
    </div>
  );
}
