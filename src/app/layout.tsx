import type { Metadata, Viewport } from "next";
import { Butterfly } from "@/components/Butterfly";
import { Nav } from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Melanthia prooviruum", template: "%s · Melanthia prooviruum" },
  description: "Bändi proovide, lugude ja ülesannete planeerimine",
};

export const viewport: Viewport = {
  themeColor: "#15120e",
  width: "device-width",
  initialScale: 1,
};

// All pages read live data from the database.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="et">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&display=swap&subset=latin,latin-ext"
        />
      </head>
      <body className="min-h-dvh">
        {/* Faint ink butterfly drifting behind the content. */}
        <Butterfly
          className="pointer-events-none fixed -right-24 top-24 z-0 w-[34rem] max-w-none rotate-[-14deg] text-lavender opacity-[0.07] sm:-right-16"
        />
        <Nav />
        <main className="relative z-10 mx-auto max-w-3xl px-4 pb-28 pt-6 sm:pb-16">{children}</main>
      </body>
    </html>
  );
}
