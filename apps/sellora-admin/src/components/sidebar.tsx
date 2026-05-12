"use client";

import { SignOutButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AppstoreOutlined,
  FolderOpenOutlined,
  LogoutOutlined,
  ProductOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
  TicketOutlined,
  TruckOutlined,
} from "@ant-design/icons";
import { Button, Menu, Space, Typography } from "antd";

const navigation = [
  { name: "Dashboard", href: "/", icon: <AppstoreOutlined /> },
  { name: "Users", href: "/users", icon: <TeamOutlined /> },
  { name: "Suppliers", href: "/suppliers", icon: <TruckOutlined /> },
  { name: "Products", href: "/products", icon: <ProductOutlined /> },
  { name: "Orders", href: "/orders", icon: <ShoppingCartOutlined /> },
  { name: "Categories", href: "/categories", icon: <FolderOpenOutlined /> },
  { name: "Vouchers", href: "/vouchers", icon: <TicketOutlined /> },
];

export function Sidebar() {
  const pathname = usePathname();
  const selectedKey =
    navigation.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href),
    )?.href ?? "/";

  return (
    <aside
      style={{
        width: 256,
        position: "fixed",
        insetBlock: 0,
        left: 0,
        zIndex: 30,
        background: "#18211d",
        borderRight: "1px solid rgba(244, 226, 195, 0.18)",
      }}
    >
      <Space
        align="center"
        size={12}
        style={{
          height: 72,
          paddingInline: 24,
          borderBottom: "1px solid rgba(244, 226, 195, 0.14)",
        }}
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-500 font-mono text-sm font-bold text-white">
          S
        </div>
        <div>
          <Typography.Text style={{ color: "#fff7ed", fontWeight: 700 }}>
            Sellora Admin
          </Typography.Text>
          <Typography.Text style={{ display: "block", color: "#bda98d", fontSize: 12 }}>
            Marketplace Ops
          </Typography.Text>
        </div>
      </Space>

      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[selectedKey]}
        style={{ borderInlineEnd: 0, padding: 12 }}
        items={navigation.map((item) => ({
          key: item.href,
          icon: item.icon,
          label: <Link href={item.href}>{item.name}</Link>,
        }))}
      />

      <Space
        orientation="vertical"
        size={8}
        style={{
          position: "absolute",
          insetInline: 12,
          bottom: 16,
          borderTop: "1px solid rgba(244, 226, 195, 0.14)",
          paddingTop: 16,
        }}
      >
        <Button
          type="text"
          block
          href="/settings"
          icon={<SettingOutlined />}
          style={{ justifyContent: "flex-start", color: "#d8c7ae" }}
        >
          Settings
        </Button>

        <SignOutButton redirectUrl="/sign-in">
          <Button
            type="text"
            block
            icon={<LogoutOutlined />}
            style={{
              justifyContent: "flex-start",
              color: "#d8c7ae",
            }}
          >
            Sign Out
          </Button>
        </SignOutButton>
      </Space>
    </aside>
  );
}
