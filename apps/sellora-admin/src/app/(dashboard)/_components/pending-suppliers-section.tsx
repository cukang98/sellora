import type { Supplier } from "@sellora/api-client";
import { DataTable } from "@/components/data-table";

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
    render: (item: Supplier) => item.user?.email ?? "\u2014",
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
        <button className="cursor-pointer rounded-lg bg-success-50 px-3 py-1.5 text-xs font-medium text-success-600 transition-colors duration-200 hover:bg-success-500 hover:text-white">
          Approve
        </button>
        <button className="cursor-pointer rounded-lg bg-danger-50 px-3 py-1.5 text-xs font-medium text-danger-600 transition-colors duration-200 hover:bg-danger-500 hover:text-white">
          Reject
        </button>
      </div>
    ),
  },
];

export function PendingSuppliersSection({
  suppliers,
}: {
  suppliers: Supplier[];
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          Pending Supplier Approvals
        </h2>
        <a
          href="/suppliers"
          className="cursor-pointer text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700"
        >
          View all
        </a>
      </div>
      <DataTable columns={supplierColumns} data={suppliers} />
    </div>
  );
}
