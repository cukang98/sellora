import type { Order } from "@sellora/api-client";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";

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
    render: (item: Order) => item.user?.name ?? item.user?.email ?? "\u2014",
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

export function RecentOrdersSection({ orders }: { orders: Order[] }) {
  return (
    <div className="space-y-2 xl:col-span-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Recent Orders</h2>
        <a
          href="/orders"
          className="cursor-pointer text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700"
        >
          View all
        </a>
      </div>
      <DataTable columns={orderColumns} data={orders} />
    </div>
  );
}
