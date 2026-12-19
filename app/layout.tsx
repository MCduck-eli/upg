import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { ShopProvider } from "@/components/shop-provider";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "UPGRADE | Kompyuter butlovchi qismlari",
  description:
    "Yuqori unumdorlikdagi kompyuterni ichidan ko‘ring: har bir komponentni 3D ko‘rinishda o‘rganing.",
};

export const viewport: Viewport = { themeColor: "#080808" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className={`${archivo.variable} antialiased`}>
      <body>
        <ShopProvider>{children}</ShopProvider>
      </body>
    </html>
  );
}
