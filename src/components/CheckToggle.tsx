"use client";

import { useOptimistic, useTransition } from "react";

/** Round checkbox that saves immediately; updates optimistically. */
export function CheckToggle({
  checked,
  action,
  label,
}: {
  checked: boolean;
  action: (next: boolean) => Promise<unknown>;
  label: string;
}) {
  const [optimistic, setOptimistic] = useOptimistic(checked);
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={optimistic}
      aria-label={label}
      aria-busy={pending}
      onClick={() =>
        startTransition(async () => {
          setOptimistic(!optimistic);
          await action(!optimistic);
        })
      }
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
    >
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-md border-2 text-sm font-bold transition ${
          optimistic ? "border-accent bg-accent text-zinc-950" : "border-zinc-600 hover:border-zinc-400"
        } ${pending ? "opacity-60" : ""}`}
      >
        {optimistic ? "✓" : ""}
      </span>
    </button>
  );
}
