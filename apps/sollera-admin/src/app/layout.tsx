import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Sidebar } from "@/components/sidebar";
import { Header } from "@/components/header";

export const metadata = {
  title: "Sollera Admin",
  description: "Sollera administration platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="font-sans bg-slate-50 text-slate-900 antialiased">
          <Sidebar />
          <div className="ml-64">
            <Header />
            <main className="p-8">{children}</main>
          </div>
        </body>
      </html>
    </ClerkProvider>
  );
}
