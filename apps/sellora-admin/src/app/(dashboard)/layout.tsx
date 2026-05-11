import { Sidebar } from "@/components/sidebar";
import { Header } from "@/components/header";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", background: "transparent" }}>
      <Sidebar />

      <div style={{ marginLeft: 256, background: "transparent" }}>
        <Header />
        <main style={{ padding: 32 }}>{children}</main>
      </div>
    </div>
  );
}
