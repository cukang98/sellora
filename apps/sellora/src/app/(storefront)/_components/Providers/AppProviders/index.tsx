"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { App as AntdApp, ConfigProvider, theme } from "antd";
import type { ThemeConfig } from "antd";
import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthReadyProvider } from "@/app/(storefront)/_components/Providers/AuthReadyProvider";
import { CartProvider } from "@/app/(storefront)/_components/Providers/CartProvider";

const storefrontTheme: ThemeConfig = {
  algorithm: theme.defaultAlgorithm,
  token: {
    colorPrimary: "#ffd814",
    colorInfo: "#232f3e",
    colorSuccess: "#007600",
    colorWarning: "#ff9900",
    colorError: "#b12704",
    colorTextBase: "#0f1111",
    colorBgBase: "#ffffff",
    borderRadius: 8,
    fontFamily:
      "var(--font-sans), 'Nunito Sans', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
  },
  components: {
    Button: {
      borderRadius: 999,
      controlHeight: 40,
      primaryShadow: "none",
      defaultBorderColor: "#b7bdbf",
    },
    Drawer: {
      colorBgElevated: "#ffffff",
    },
    Input: {
      activeBorderColor: "#ff9900",
      hoverBorderColor: "#ff9900",
      activeShadow: "0 0 0 3px rgba(255, 153, 0, 0.18)",
    },
    Select: {
      activeBorderColor: "#ff9900",
      hoverBorderColor: "#ff9900",
    },
    InputNumber: {
      activeBorderColor: "#ff9900",
      hoverBorderColor: "#ff9900",
    },
    Segmented: {
      itemSelectedBg: "#232f3e",
      itemSelectedColor: "#ffffff",
    },
    Tag: {
      defaultBg: "#f3f4f6",
      defaultColor: "#1d2229",
    },
  },
};

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 45_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
        queryCache: new QueryCache({
          onError: (error) => {
            console.error("[sellora-storefront]", error);
          },
        }),
      }),
  );

  return (
    <ConfigProvider theme={storefrontTheme}>
      <AntdApp>
        <QueryClientProvider client={queryClient}>
          <AuthReadyProvider>
            <CartProvider>{children}</CartProvider>
          </AuthReadyProvider>
        </QueryClientProvider>
      </AntdApp>
    </ConfigProvider>
  );
}
