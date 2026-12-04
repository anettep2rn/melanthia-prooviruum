"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Butterfly } from "./Butterfly";

const LINKS = [
  { href: "/lood", label: "Lood", icon: "♪" },
  { href: "/proovid", label: "Proovid", icon: "☾" },
  { href: "/ulesanded", label: "Ülesanded", icon: "✦" },
];

export function Nav() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-lavender/15 bg-zinc-950/75 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <Link href="/proovid" className="group flex items-center gap-2">
            <Butterfly className="h-7 w-10 text-accent transition group-hover:text-accent-strong" />
            <span className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-wide">
              Melanthia <span className="italic text-lavender">prooviruum</span>
            </span>
          </Link>
          <nav aria-label="Peamenüü" className="hidden gap-1 sm:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive(l.href)
                    ? "bg-plum/60 text-zinc-50 ring-1 ring-lavender/40"
                    : "text-zinc-400 hover:bg-plum/30 hover:text-zinc-100"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Bottom tab bar on phones – reachable with a thumb during rehearsal. */}
      <nav
        aria-label="Peamenüü"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-lavender/15 bg-zinc-950/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden"
      >
        <div className="grid grid-cols-3">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                isActive(l.href) ? "text-accent" : "text-zinc-400"
              }`}
            >
              <span aria-hidden className="text-lg leading-none">
                {l.icon}
              </span>
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
