import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "RESET - Gamified Life Tracker",
  description: "일상 습관을 게임처럼 관리하고 추적하는 자기관리 앱",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={inter.className}>
        <AuthProvider>
          <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100">
            {children}
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}