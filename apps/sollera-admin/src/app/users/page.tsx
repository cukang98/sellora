import { Plus } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";

const users = [
  { id: "1", name: "Alice Johnson", email: "alice@example.com", role: "customer", status: "active", joined: "2026-03-15" },
  { id: "2", name: "Bob Smith", email: "bob@example.com", role: "supplier", status: "active", joined: "2026-03-20" },
  { id: "3", name: "Carol White", email: "carol@example.com", role: "customer", status: "active", joined: "2026-04-01" },
  { id: "4", name: "Dan Brown", email: "dan@example.com", role: "admin", status: "active", joined: "2026-01-10" },
  { id: "5", name: "Eve Davis", email: "eve@example.com", role: "customer", status: "suspended", joined: "2026-04-18" },
  { id: "6", name: "Frank Miller", email: "frank@example.com", role: "supplier", status: "active", joined: "2026-04-22" },
];

const columns = [
  { key: "name", header: "Name", render: (item: typeof users[0]) => (
    <div>
      <p className="font-medium text-slate-900">{item.name}</p>
      <p className="text-xs text-slate-500">{item.email}</p>
    </div>
  )},
  { key: "role", header: "Role", render: (item: typeof users[0]) => (
    <span className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium capitalize text-primary-700">
      {item.role}
    </span>
  )},
  { key: "status", header: "Status", render: (item: typeof users[0]) => (
    <StatusBadge status={item.status} />
  )},
  { key: "joined", header: "Joined" },
  { key: "actions", header: "", render: () => (
    <button className="text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700 cursor-pointer">
      View
    </button>
  )},
];

export default function UsersPage() {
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

      <div className="flex gap-2">
        {["All", "Customer", "Supplier", "Admin"].map((filter) => (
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

      <DataTable columns={columns} data={users} />
    </div>
  );
}
