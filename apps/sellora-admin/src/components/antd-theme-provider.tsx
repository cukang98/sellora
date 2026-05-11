"use client";

import { App as AntdApp, ConfigProvider, theme } from "antd";
import type { ThemeConfig } from "antd";

const selloraTheme: ThemeConfig = {
  algorithm: theme.defaultAlgorithm,
  token: {
    colorPrimary: "#8b5a2b",
    colorSuccess: "#2f9e75",
    colorWarning: "#d8891f",
    colorError: "#c24132",
    colorInfo: "#2f6f73",
    colorTextBase: "#1e2520",
    colorBgBase: "#f6f1e8",
    borderRadius: 8,
    fontFamily:
      "'Fira Sans', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
    fontFamilyCode:
      "'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  components: {
    Button: {
      borderRadius: 8,
      controlHeight: 40,
      primaryShadow: "0 12px 24px rgba(139, 90, 43, 0.18)",
    },
    Card: {
      borderRadiusLG: 8,
      colorBorderSecondary: "#eadfce",
      boxShadowTertiary: "0 16px 36px rgba(54, 44, 30, 0.08)",
    },
    Layout: {
      bodyBg: "#f6f1e8",
      headerBg: "rgba(255, 252, 246, 0.9)",
      siderBg: "#18211d",
    },
    Menu: {
      darkItemBg: "#18211d",
      darkItemColor: "#d8c7ae",
      darkItemHoverBg: "#24342d",
      darkItemSelectedBg: "#8b5a2b",
      darkItemSelectedColor: "#fff7ed",
    },
    Table: {
      borderColor: "#eadfce",
      headerBg: "#f1e7d7",
      headerColor: "#66503a",
      rowHoverBg: "#fff7ec",
    },
    Tag: {
      borderRadiusSM: 999,
      fontSizeSM: 12,
    },
  },
};

export function AntdThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <ConfigProvider theme={selloraTheme}>
      <AntdApp>{children}</AntdApp>
    </ConfigProvider>
  );
}
