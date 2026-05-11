"use client";

import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, Space, Typography } from "antd";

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
    <Card hoverable>
      <div className="flex items-start justify-between">
        <div>
          <Typography.Text type="secondary">{title}</Typography.Text>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900">
            {value}
          </p>
        </div>
        <div className={`rounded-lg p-2.5 ${iconBg}`}>
          <Icon className={`h-5 w-5 ${iconColor}`} />
        </div>
      </div>
      <Space className="mt-4" size={6}>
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
        <Typography.Text type="secondary">vs last month</Typography.Text>
      </Space>
    </Card>
  );
}
