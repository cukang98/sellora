"use client";

import { Tag } from "antd";

const statusColors: Record<string, string> = {
  active: "success",
  approved: "success",
  completed: "success",
  published: "success",
  pending: "gold",
  draft: "default",
  rejected: "error",
  cancelled: "error",
  suspended: "error",
  processing: "processing",
  shipped: "cyan",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Tag color={statusColors[status] ?? "default"} style={{ textTransform: "capitalize" }}>
      {status}
    </Tag>
  );
}
