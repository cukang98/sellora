import { Plus } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";

const suppliers = [
  { id: "1", company: "Fresh Farms Co.", owner: "Jane Doe", email: "contact@freshfarms.com", products: 24, status: "active", joined: "2026-02-10" },
  { id: "2", company: "TechGear Hub", owner: "John Lee", email: "info@techgearhub.com", products: 56, status: "active", joined: "2026-03-05" },
  { id: "3", company: "Artisan Goods", owner: "Maria Garcia", email: "hello@artisangoods.com", products: 0, status: "pending", joined: "2026-05-05" },
  { id: "4", company: "Urban Style Co.", owner: "Tom Chen", email: "tom@urbanstyle.co", products: 38, status: "active", joined: "2026-01-20" },
  { id: "5", company: "Green Living", owner: "Sara Kim", email: "sara@greenliving.com", products: 0, status: "pending", joined: "2026-05-06" },
  { id: "6", company: "Luxe Beauty", owner: "Amy Tan", email: "amy@luxebeauty.com", products: 12, status: "suspended", joined: "2026-03-15" },
];

const columns = [
  { key: "company", header: "Company", render: (item: typeof suppliers[0]) => (
    <div>
      <p className="font-medium text-slate-900">{item.company}</p>
      <p className="text-xs text-slate-500">{item.owner}</p>
    </div>
  )},
  { key: "email", header: "Email" },
  { key: "products", header: "Products", render: (item: typeof suppliers[0]) => (
    <span className="font-mono">{item.products}</span>
  )},
  { key: "status", header: "Status", render: (item: typeof suppliers[0]) => (
    <StatusBadge status={item.status} />
  )},
  { key: "joined", header: "Joined" },
  { key: "actions", header: "", render: (item: typeof suppliers[0]) => (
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
  )},
];

export default function SuppliersPage() {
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

      <div className="flex gap-2">
        {["All", "Active", "Pending", "Suspended"].map((filter) => (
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

      <DataTable columns={columns} data={suppliers} />
    </div>
  );
}
