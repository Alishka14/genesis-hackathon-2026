import type { Metadata, Viewport } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Панель владельца — INNOVERSA GROUP (демо)", template: "%s — Панель владельца" },
  robots: { index: false, follow: false, nocache: true },
};
export const viewport: Viewport = { themeColor: "#101820" };

/** Separate root layout: the owner area never shares public navigation or public JSON-LD. */
export default function DashboardRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-dvh bg-paper antialiased">{children}</body>
    </html>
  );
}
