import { DollarSign, ShoppingCart, Truck, Users } from "lucide-react";
import { StatCard } from "@/components/stat-card";

type DashboardStatsProps = {
  activeSuppliers: number;
  activeUsers: number;
  totalOrders: number;
  totalRevenue: number;
};

function formatMoney(value: number): string {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function DashboardStats({
  activeSuppliers,
  activeUsers,
  totalOrders,
  totalRevenue,
}: DashboardStatsProps) {
  const stats = [
    {
      title: "Total Revenue",
      value: formatMoney(totalRevenue),
      change: "-",
      trend: "up" as const,
      icon: DollarSign,
      iconColor: "text-success-600",
      iconBg: "bg-success-50",
    },
    {
      title: "Total Orders",
      value: String(totalOrders),
      change: "-",
      trend: "up" as const,
      icon: ShoppingCart,
      iconColor: "text-primary-600",
      iconBg: "bg-primary-50",
    },
    {
      title: "Active Users",
      value: String(activeUsers),
      change: "-",
      trend: "up" as const,
      icon: Users,
      iconColor: "text-primary-600",
      iconBg: "bg-primary-100",
    },
    {
      title: "Active Suppliers",
      value: String(activeSuppliers),
      change: "-",
      trend: "up" as const,
      icon: Truck,
      iconColor: "text-warning-600",
      iconBg: "bg-warning-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <StatCard key={stat.title} {...stat} />
      ))}
    </div>
  );
}
