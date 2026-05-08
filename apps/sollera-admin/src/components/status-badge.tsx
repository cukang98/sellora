const statusStyles: Record<string, string> = {
  active: "bg-success-50 text-success-600",
  approved: "bg-success-50 text-success-600",
  completed: "bg-success-50 text-success-600",
  published: "bg-success-50 text-success-600",
  pending: "bg-warning-50 text-warning-600",
  draft: "bg-slate-100 text-slate-600",
  rejected: "bg-danger-50 text-danger-600",
  cancelled: "bg-danger-50 text-danger-600",
  suspended: "bg-danger-50 text-danger-600",
  processing: "bg-primary-50 text-primary-600",
  shipped: "bg-primary-50 text-primary-600",
};

export function StatusBadge({ status }: { status: string }) {
  const style = statusStyles[status] ?? "bg-slate-100 text-slate-600";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${style}`}
    >
      {status}
    </span>
  );
}
