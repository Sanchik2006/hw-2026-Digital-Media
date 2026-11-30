import type { Metadata } from "next";
import "./globals.css";


export const metadata: Metadata = {
  title: "包浆图片生成器",
  description: "让你的图片拥有互联网流传的痕迹",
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
