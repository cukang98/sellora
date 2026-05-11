export const metadata = {
  title: "Sellora Supplier Portal",
  description: "Sellora supplier management portal",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
