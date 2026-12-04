"use client";

import { useRef, useState, useTransition } from "react";
import { Spinner } from "./Spinner";

/**
 * A delete button that asks for confirmation in a dialog before running
 * the given server action.
 */
export function ConfirmDelete({
  action,
  title,
  message,
  label = "Kustuta",
  confirmLabel = "Jah, kustuta",
  className = "btn-danger",
}: {
  action: () => Promise<unknown>;
  title: string;
  message: React.ReactNode;
  label?: React.ReactNode;
  confirmLabel?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function confirm() {
    setError(undefined);
    startTransition(async () => {
      try {
        await action();
        ref.current?.close();
      } catch (e) {
        // redirect() inside a server action throws a special error; let Next handle it.
        if (e && typeof e === "object" && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")) {
          throw e;
        }
        setError("Kustutamine ebaõnnestus. Palun proovi uuesti.");
      }
    });
  }

  return (
    <>
      <button type="button" className={className} onClick={() => ref.current?.showModal()}>
        {label}
      </button>
      <dialog
        ref={ref}
        className="m-auto w-[min(92vw,26rem)] rounded-xl border border-zinc-800 bg-zinc-900 p-0 text-zinc-100 shadow-2xl"
        aria-labelledby="confirm-title"
      >
        <div className="p-5">
          <h2 id="confirm-title" className="text-lg font-semibold">
            {title}
          </h2>
          <div className="mt-2 text-sm text-zinc-300">{message}</div>
          {error && (
            <p role="alert" className="mt-3 text-sm text-red-300">
              {error}
            </p>
          )}
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" className="btn-secondary" onClick={() => ref.current?.close()} disabled={pending}>
              Loobu
            </button>
            <button type="button" className="btn-danger" onClick={confirm} disabled={pending} aria-busy={pending}>
              {pending && <Spinner />}
              {pending ? "Kustutan…" : confirmLabel}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
