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
        <main className="relative z-10 mx-auto max-w-3xl px-4 pb-10 pt-6">{children}</main>
        {/* Extra bottom padding on phones keeps the footer above the tab bar. */}
        <footer className="relative z-10 mx-auto max-w-3xl border-t border-lavender/15 px-4 pt-6 pb-24 text-center text-xs text-zinc-500 sm:pb-8">
          © 2026 Melanthia OÜ. Built with Claude Code
        </footer>
      </body>
    </html>
  );
}
