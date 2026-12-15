import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Be_Vietnam_Pro } from "next/font/google";
import { DemoProvider } from "@/features/demo/demo-provider";
import { AppShell } from "@/components/layout/app-shell";
import "./globals.css";
import "@/features/chat/chat.css";

const vietnam = Be_Vietnam_Pro({
  variable: "--font-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Xe Ơi — Hiểu xe, an tâm đi", template: "%s | Xe Ơi" },
  description:
    "Góc kiến thức và kinh nghiệm về sự cố xe máy dành cho sinh viên. Cùng hiểu xe, kiểm tra an toàn và chia sẻ những bài học nhỏ trên hành trình.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="vi" className={`${vietnam.variable} antialiased`}>
      <body>
        <DemoProvider>
          <AppShell>{children}</AppShell>
        </DemoProvider>
      </body>
    </html>
  );
}
