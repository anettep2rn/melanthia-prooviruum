import type { Metadata, Viewport } from "next";
import { Nav } from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Melanthia prooviruum", template: "%s · Melanthia prooviruum" },
  description: "Bändi proovide, lugude ja ülesannete planeerimine",
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
};

// All pages read live data from the database.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="et">
      <body className="min-h-dvh">
        <Nav />
        <main className="mx-auto max-w-3xl px-4 pb-28 pt-6 sm:pb-16">{children}</main>
      </body>
    </html>
  );
}
