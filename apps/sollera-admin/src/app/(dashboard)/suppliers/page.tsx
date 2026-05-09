"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { api } from "@/lib/api/client";
import type { Supplier } from "@sollera/api-client";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";

const columns = [
  {
    key: "company",
    header: "Company",
    render: (item: Supplier) => (
      <div>
        <p className="font-medium text-slate-900">{item.companyName}</p>
        <p className="text-xs text-slate-500">{item.user?.name ?? "—"}</p>
      </div>
    ),
  },
  {
    key: "email",
    header: "Email",
    render: (item: Supplier) => item.user?.email ?? "—",
  },
  {
    key: "products",
    header: "Products",
    render: (item: Supplier) => (
      <span className="font-mono">{item._count?.products ?? 0}</span>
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
    render: (item: Supplier) =>
      new Date(item.createdAt).toISOString().slice(0, 10),
  },
  {
    key: "actions",
    header: "",
    render: (item: Supplier) => (
      <div className="flex gap-2">
        {item.status === "pending" ? (
          <>
            <button className="rounded-lg bg-success-50 px-3 py-1.5 text-xs font-medium text-success-600 transition-colors duration-200 hover:bg-success-500 hover:text-white cursor-pointer">
              Approve
            </button>
            <button className="rounded-lg bg-danger-50 px-3 py-1.5 text-xs font-medium text-danger-600 transition-colors duration-200 hover:bg-danger-500 hover:text-white cursor-pointer">
              Reject
            </button>
          </>
        ) : (
          <button className="text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700 cursor-pointer">
            View
          </button>
        )}
      </div>
    ),
  },
];

export default function SuppliersPage() {
  const { data, error, isPending } = useQuery<Supplier[], Error>({
    queryKey: ["suppliers"],
    queryFn: () => api.suppliers.list(),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers"
        description="Manage marketplace suppliers and approvals"
        action={
          <button className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-primary-700 cursor-pointer">
            <Plus className="h-4 w-4" />
            Invite Supplier
          </button>
        }
      />

      {error && (
        <div className="rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">
          {error.message ?? "Failed to load suppliers"}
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
