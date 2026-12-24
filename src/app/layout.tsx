import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Invoice BAS | PT. Bangunan Abid Sejahtera",
  description: "Sistem invoice PT. Bangunan Abid Sejahtera"
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
