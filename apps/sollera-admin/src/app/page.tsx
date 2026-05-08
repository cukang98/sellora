import {
  Users,
  ShoppingCart,
  Truck,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
} from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";

const stats = [
  {
    title: "Total Revenue",
    value: "$48,250",
    change: "+12.5%",
    trend: "up" as const,
    icon: DollarSign,
    iconColor: "text-success-600",
    iconBg: "bg-success-50",
  },
  {
    title: "Total Orders",
    value: "1,284",
    change: "+8.2%",
    trend: "up" as const,
    icon: ShoppingCart,
    iconColor: "text-primary-600",
    iconBg: "bg-primary-50",
  },
  {
    title: "Active Users",
    value: "3,427",
    change: "+15.3%",
    trend: "up" as const,
    icon: Users,
    iconColor: "text-primary-600",
    iconBg: "bg-primary-100",
  },
  {
    title: "Active Suppliers",
    value: "142",
    change: "+3.1%",
    trend: "up" as const,
    icon: Truck,
    iconColor: "text-warning-600",
    iconBg: "bg-warning-50",
  },
];

const recentOrders = [
  { id: "ORD-001", customer: "Alice Johnson", total: "$245.00", status: "completed", date: "2026-05-08" },
  { id: "ORD-002", customer: "Bob Smith", total: "$189.50", status: "processing", date: "2026-05-08" },
  { id: "ORD-003", customer: "Carol White", total: "$532.00", status: "pending", date: "2026-05-07" },
  { id: "ORD-004", customer: "Dan Brown", total: "$67.25", status: "shipped", date: "2026-05-07" },
  { id: "ORD-005", customer: "Eve Davis", total: "$1,200.00", status: "completed", date: "2026-05-06" },
];

const orderColumns = [
  { key: "id", header: "Order ID", render: (item: typeof recentOrders[0]) => (
    <span className="font-mono text-sm font-medium text-primary-600">{item.id}</span>
  )},
  { key: "customer", header: "Customer" },
  { key: "total", header: "Total", render: (item: typeof recentOrders[0]) => (
    <span className="font-mono font-medium">{item.total}</span>
  )},
  { key: "status", header: "Status", render: (item: typeof recentOrders[0]) => (
    <StatusBadge status={item.status} />
  )},
  { key: "date", header: "Date" },
];

const pendingSuppliers = [
  { name: "Fresh Farms Co.", email: "contact@freshfarms.com", date: "2026-05-07", products: 0 },
  { name: "TechGear Hub", email: "info@techgearhub.com", date: "2026-05-06", products: 0 },
  { name: "Artisan Goods", email: "hello@artisangoods.com", date: "2026-05-05", products: 0 },
];

const supplierColumns = [
  { key: "name", header: "Company", render: (item: typeof pendingSuppliers[0]) => (
    <span className="font-medium text-slate-900">{item.name}</span>
  )},
  { key: "email", header: "Email" },
  { key: "date", header: "Applied" },
  { key: "actions", header: "", render: () => (
    <div className="flex gap-2">
      <button className="rounded-lg bg-success-50 px-3 py-1.5 text-xs font-medium text-success-600 transition-colors duration-200 hover:bg-success-500 hover:text-white cursor-pointer">
        Approve
      </button>
      <button className="rounded-lg bg-danger-50 px-3 py-1.5 text-xs font-medium text-danger-600 transition-colors duration-200 hover:bg-danger-500 hover:text-white cursor-pointer">
        Reject
      </button>
    </div>
  )},
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Overview of your marketplace performance"
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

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
                <p className="text-sm font-medium text-slate-900">Pending Orders</p>
                <p className="text-2xl font-semibold text-slate-900 font-mono">23</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="rounded-lg bg-primary-50 p-2">
                <TrendingUp className="h-4 w-4 text-primary-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Conversion Rate</p>
                <p className="text-2xl font-semibold text-slate-900 font-mono">3.24%</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="rounded-lg bg-success-50 p-2">
                <CheckCircle className="h-4 w-4 text-success-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Fulfillment Rate</p>
                <p className="text-2xl font-semibold text-slate-900 font-mono">97.8%</p>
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
