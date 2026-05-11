import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { AntdThemeProvider } from "@/components/antd-theme-provider";
import { AuthReadyProvider } from "@/components/auth-ready-provider";

export const metadata = {
  title: "Sellora Admin",
  description: "Sellora administration platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>
          <AntdRegistry>
            <AntdThemeProvider>
              <AuthReadyProvider>{children}</AuthReadyProvider>
            </AntdThemeProvider>
          </AntdRegistry>
        </body>
      </html>
    </ClerkProvider>
  );
}
