import type { Metadata } from "next";
import "./globals.css";


export const metadata: Metadata = {
  title: "包浆图片生成器",
  description: "生成赛博包浆表情包",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      className={"h-full antialiased"}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
