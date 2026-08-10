import "./globals.css";

export const metadata = {
  title: "VPP Minh Kim — Quản lý bán hàng",
  description: "Phần mềm quản lý bán hàng VPP Minh Kim",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
