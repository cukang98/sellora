import { CheckCircle, Clock, TrendingUp } from "lucide-react";

type QuickStatsSectionProps = {
  pendingOrders: number;
};

export function QuickStatsSection({ pendingOrders }: QuickStatsSectionProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-900">Quick Stats</h2>
      <div className="space-y-3">
        <QuickStatCard
          icon={<Clock className="h-4 w-4 text-warning-600" />}
          iconBg="bg-warning-50"
          label="Pending Orders"
          value={String(pendingOrders)}
        />
        <QuickStatCard
          icon={<TrendingUp className="h-4 w-4 text-primary-600" />}
          iconBg="bg-primary-50"
          label="Conversion Rate"
          value="\u2014"
        />
        <QuickStatCard
          icon={<CheckCircle className="h-4 w-4 text-success-600" />}
          iconBg="bg-success-50"
          label="Fulfillment Rate"
          value="\u2014"
        />
      </div>
    </div>
  );
}

function QuickStatCard({
  icon,
  iconBg,
  label,
  value,
}: {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className={`rounded-lg p-2 ${iconBg}`}>{icon}</div>
      <div>
        <p className="text-sm font-medium text-slate-900">{label}</p>
        <p className="font-mono text-2xl font-semibold text-slate-900">
          {value}
        </p>
      </div>
    </div>
  );
}
