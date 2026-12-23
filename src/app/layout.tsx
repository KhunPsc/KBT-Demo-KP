import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PEA Knowledge Hub — ระบบฐานความรู้องค์กรอัจฉริยะ (Demo)",
  description:
    "Interactive Knowledge Base Demo สำหรับการไฟฟ้าส่วนภูมิภาค (กฟภ.) พร้อมตัวละคร NPC ผู้เชี่ยวชาญสไตล์ Ghibli Pixel Art, Side-by-Side PDF/Markdown Citation และ AI-Ready API",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Prompt:wght@400;500;600;700&family=Sarabun:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen selection:bg-purple-200 selection:text-purple-950">
        {children}
      </body>
    </html>
  );
}
