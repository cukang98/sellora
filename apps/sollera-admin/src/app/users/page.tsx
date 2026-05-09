"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { api } from "@/lib/api/client";
import type { User } from "@sollera/api-client";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";

const columns = [
  {
    key: "name",
    header: "Name",
    render: (item: User) => (
      <div>
        <p className="font-medium text-slate-900">{item.name ?? "—"}</p>
        <p className="text-xs text-slate-500">{item.email}</p>
      </div>
    ),
  },
  {
    key: "role",
    header: "Role",
    render: (item: User) => (
      <span className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium capitalize text-primary-700">
        {item.role}
      </span>
    ),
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
    render: () => (
      <button className="text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700 cursor-pointer">
        View
      </button>
    ),
  },
];

export default function UsersPage() {
  const { data, error, isPending } = useQuery<User[], Error>({
    queryKey: ["users"],
    queryFn: () => api.users.list(),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Manage all registered users"
        action={
          <button className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-primary-700 cursor-pointer">
            <Plus className="h-4 w-4" />
            Add User
          </button>
        }
      />

      {error && (
        <div className="rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">
          {error.message ?? "Failed to load users"}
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
