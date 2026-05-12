"use client";

import { useUser } from "@clerk/nextjs";
import { BellOutlined, SearchOutlined } from "@ant-design/icons";
import { Avatar, Badge, Button, Input, Space, Typography } from "antd";

export function Header() {
  const { user } = useUser();
  const displayName = user?.fullName ?? user?.primaryEmailAddress?.emailAddress ?? "Admin";
  const email = user?.primaryEmailAddress?.emailAddress ?? "admin@sellora.com";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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
          <Avatar src={user?.imageUrl} style={{ backgroundColor: "#8b5a2b" }}>
            {initials || "A"}
          </Avatar>
          <div>
            <Typography.Text strong>{displayName}</Typography.Text>
            <Typography.Text type="secondary" style={{ display: "block", fontSize: 12 }}>
              {email}
            </Typography.Text>
          </div>
        </Space>
      </Space>
    </header>
  );
}
