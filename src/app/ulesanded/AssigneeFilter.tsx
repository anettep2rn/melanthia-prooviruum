"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Spinner } from "@/components/Spinner";

export function AssigneeFilter({ members, value }: { members: { id: string; name: string }[]; value: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  return (
    <div className="relative">
      <label htmlFor="liige" className="sr-only">
        Vastutaja
      </label>
      <select
        id="liige"
        className="input pr-9"
        value={value}
        onChange={(e) => {
          const next = new URLSearchParams(params);
          if (e.target.value) next.set("liige", e.target.value);
          else next.delete("liige");
          startTransition(() => router.push(`/ulesanded${next.size ? `?${next}` : ""}`));
        }}
      >
        <option value="">Kõik vastutajad</option>
        <option value="maaramata">Määramata</option>
        {members.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>
      {pending && <Spinner className="absolute top-3.5 right-9 h-4 w-4 text-zinc-400" />}
    </div>
  );
}
