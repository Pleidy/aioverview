import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "AI模型平台对比",
  description:
    "全面的AI模型价格与性能对比。跟踪OpenAI、Anthropic、谷歌等95%以上AI平台的价格。",
  keywords: [
    "AI模型",
    "价格对比",
    "GPT-4",
    "Claude",
    "Gemini",
    "LLM定价",
    "AI平台对比",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className={inter.variable}>
      <body className="min-h-screen bg-background font-sans antialiased">
        <div className="relative flex min-h-screen flex-col">
          <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-14 items-center">
              <a href="/" className="flex items-center gap-2 font-bold text-lg">
                AI模型对比
              </a>
              <nav className="ml-auto flex items-center gap-4 text-sm">
                <a href="/" className="transition-colors hover:text-foreground/80">
                  首页
                </a>
                <a href="/logs" className="transition-colors hover:text-foreground/80">
                  更新动态
                </a>
              </nav>
            </div>
          </header>
          <main className="flex-1">{children}</main>
          <footer className="border-t py-6 text-center text-xs text-muted-foreground">
            <p>AI模型平台对比 — 数据每日从官方来源更新。</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
