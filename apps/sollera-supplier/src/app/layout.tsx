export const metadata = {
  title: "Sollera Supplier Portal",
  description: "Sollera supplier management portal",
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
