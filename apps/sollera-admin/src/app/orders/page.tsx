import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";

const orders = [
  { id: "ORD-001", customer: "Alice Johnson", items: 3, total: "$245.00", status: "completed", date: "2026-05-08" },
  { id: "ORD-002", customer: "Bob Smith", items: 1, total: "$189.50", status: "processing", date: "2026-05-08" },
  { id: "ORD-003", customer: "Carol White", items: 5, total: "$532.00", status: "pending", date: "2026-05-07" },
  { id: "ORD-004", customer: "Dan Brown", items: 2, total: "$67.25", status: "shipped", date: "2026-05-07" },
  { id: "ORD-005", customer: "Eve Davis", items: 4, total: "$1,200.00", status: "completed", date: "2026-05-06" },
  { id: "ORD-006", customer: "Frank Miller", items: 1, total: "$45.99", status: "cancelled", date: "2026-05-06" },
  { id: "ORD-007", customer: "Grace Lee", items: 2, total: "$158.00", status: "pending", date: "2026-05-05" },
  { id: "ORD-008", customer: "Henry Park", items: 6, total: "$890.00", status: "processing", date: "2026-05-05" },
];

const columns = [
  { key: "id", header: "Order ID", render: (item: typeof orders[0]) => (
    <span className="font-mono text-sm font-medium text-primary-600">{item.id}</span>
  )},
  { key: "customer", header: "Customer", render: (item: typeof orders[0]) => (
    <span className="font-medium text-slate-900">{item.customer}</span>
  )},
  { key: "items", header: "Items", render: (item: typeof orders[0]) => (
    <span className="font-mono">{item.items}</span>
  )},
  { key: "total", header: "Total", render: (item: typeof orders[0]) => (
    <span className="font-mono font-medium">{item.total}</span>
  )},
  { key: "status", header: "Status", render: (item: typeof orders[0]) => (
    <StatusBadge status={item.status} />
  )},
  { key: "date", header: "Date" },
  { key: "actions", header: "", render: () => (
    <button className="text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700 cursor-pointer">
      View
    </button>
  )},
];

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Track and manage all marketplace orders"
      />

      <div className="flex gap-2">
        {["All", "Pending", "Processing", "Shipped", "Completed", "Cancelled"].map((filter) => (
          <button
            key={filter}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-200 cursor-pointer ${
              filter === "All"
                ? "bg-primary-50 text-primary-700"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      <DataTable columns={columns} data={orders} />
    </div>
  );
}
