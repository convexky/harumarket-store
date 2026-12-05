import type { Metadata } from "next";
import { Analytics } from "@/components/Analytics";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "하루마켓",
  description: "생활용품 온라인 스토어 하루마켓",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <CartProvider>
          <Header />
          {children}
        </CartProvider>
        <Analytics />
      </body>
    </html>
  );
}
