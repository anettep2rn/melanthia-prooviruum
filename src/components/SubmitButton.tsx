"use client";

import { useFormStatus } from "react-dom";
import { Spinner } from "./Spinner";

export function SubmitButton({
  children,
  pendingText = "Salvestan…",
  className = "btn-primary",
  pending: pendingProp,
}: {
  children: React.ReactNode;
  pendingText?: string;
  className?: string;
  /** Pass when the form is submitted with onSubmit (useFormStatus does not see it then). */
  pending?: boolean;
}) {
  const status = useFormStatus();
  const pending = pendingProp ?? status.pending;
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {pending && <Spinner />}
      {pending ? pendingText : children}
    </button>
  );
}
