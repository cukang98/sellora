"use client";

import { Space, Typography } from "antd";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <Space align="center" size={10}>
          <div className="h-7 w-1.5 rounded-full bg-primary-500" />
          <Typography.Title level={2} style={{ margin: 0 }}>
            {title}
          </Typography.Title>
        </Space>
        {description && (
          <Typography.Text type="secondary" style={{ display: "block", marginTop: 6 }}>
            {description}
          </Typography.Text>
        )}
      </div>
      {action}
    </div>
  );
}
