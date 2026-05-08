import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  trend: "up" | "down";
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
}

export function StatCard({
  title,
  value,
  change,
  trend,
  icon: Icon,
  iconColor,
  iconBg,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 transition-shadow duration-200 hover:shadow-md cursor-pointer">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900 font-mono">
            {value}
          </p>
        </div>
        <div className={`rounded-lg p-2.5 ${iconBg}`}>
          <Icon className={`h-5 w-5 ${iconColor}`} />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-1.5">
        {trend === "up" ? (
          <ArrowUpRight className="h-4 w-4 text-success-500" />
        ) : (
          <ArrowDownRight className="h-4 w-4 text-danger-500" />
        )}
        <span
          className={`text-sm font-medium ${
            trend === "up" ? "text-success-600" : "text-danger-600"
          }`}
        >
          {change}
        </span>
        <span className="text-sm text-slate-400">vs last month</span>
      </div>
    </div>
  );
}
