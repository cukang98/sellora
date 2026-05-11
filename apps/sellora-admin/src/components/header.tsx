"use client";

import { BellOutlined, SearchOutlined } from "@ant-design/icons";
import { Avatar, Badge, Button, Input, Space, Typography } from "antd";

export function Header() {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        height: 72,
        paddingInline: 32,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: "1px solid #eadfce",
        backdropFilter: "blur(16px)",
      }}
    >
      <Input
        prefix={<SearchOutlined />}
        placeholder="Search users, orders, products..."
        style={{ width: 384 }}
        allowClear
      />

      <Space size={20}>
        <Badge dot color="#c24132">
          <Button type="text" shape="circle" icon={<BellOutlined />} />
        </Badge>
        <Space size={12}>
          <Avatar style={{ backgroundColor: "#8b5a2b" }}>A</Avatar>
          <div>
            <Typography.Text strong>Admin</Typography.Text>
            <Typography.Text type="secondary" style={{ display: "block", fontSize: 12 }}>
              admin@sellora.com
            </Typography.Text>
          </div>
        </Space>
      </Space>
    </header>
  );
}
