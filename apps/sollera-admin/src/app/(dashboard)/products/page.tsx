"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { api } from "@/lib/api/client";
import type { Product } from "@sollera/api-client";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";

function formatPrice(price: string): string {
  const n = Number(price);
  return Number.isFinite(n)
    ? `$${n.toFixed(2)}`
    : price;
}

const columns = [
  {
    key: "name",
    header: "Product",
    render: (item: Product) => (
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
          <span className="text-xs text-slate-400">IMG</span>
        </div>
        <div>
          <p className="font-medium text-slate-900">{item.name}</p>
          <p className="text-xs text-slate-500">
            {item.supplier?.companyName ?? "—"}
          </p>
        </div>
      </div>
    ),
  },
  {
    key: "category",
    header: "Category",
    render: (item: Product) => (
      <span className="text-sm text-slate-600">
        {item.category?.name ?? "—"}
      </span>
    ),
  },
  {
    key: "price",
    header: "Price",
    render: (item: Product) => (
      <span className="font-mono font-medium">{formatPrice(item.price)}</span>
    ),
  },
  {
    key: "status",
    header: "Status",
    render: (item: Product) => <StatusBadge status={item.status} />,
  },
  {
    key: "actions",
    header: "",
    render: () => (
      <button className="text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700 cursor-pointer">
        Edit
      </button>
    ),
  },
];

export default function ProductsPage() {
  const { data, error, isPending } = useQuery<Product[], Error>({
    queryKey: ["products"],
    queryFn: () => api.products.list(),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Manage all marketplace products"
        action={
          <button className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-primary-700 cursor-pointer">
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        }
      />

      {error && (
        <div className="rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">
          {error.message ?? "Failed to load products"}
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
