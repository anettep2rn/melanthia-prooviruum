"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-xl font-semibold">Midagi läks valesti</h1>
      <p className="mt-2 text-zinc-400">
        Andmete laadimine või salvestamine ebaõnnestus. Kontrolli internetiühendust ja proovi uuesti.
      </p>
      <div className="mt-6 flex justify-center gap-2">
        <button className="btn-primary" onClick={() => reset()}>
          Proovi uuesti
        </button>
        <Link href="/proovid" className="btn-secondary">
          Avalehele
        </Link>
      </div>
    </div>
  );
}
