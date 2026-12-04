"use client";

import { useEffect, useRef } from "react";
import type { ActionState } from "@/lib/action-state";
import { useFormAction } from "@/lib/useFormAction";
import { FieldError, FormError } from "./FormMessages";
import { SubmitButton } from "./SubmitButton";

export function IssueForm({ action }: { action: (prev: ActionState, fd: FormData) => Promise<ActionState> }) {
  const { state, onSubmit, pending } = useFormAction(action);
  const ref = useRef<HTMLFormElement>(null);
  const fe = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-3" noValidate>
      <FormError message={state.error} />
      <div>
        <label htmlFor="issue-title" className="label">
          Uus probleem või lõik
        </label>
        <input
          id="issue-title"
          name="title"
          className="input"
          placeholder="nt Sild: bass jääb maha"
          maxLength={140}
          aria-invalid={!!fe.title}
        />
        <FieldError message={fe.title} />
      </div>
      <div>
        <label htmlFor="issue-details" className="label">
          Lisainfo (valikuline)
        </label>
        <textarea id="issue-details" name="details" rows={2} className="input" maxLength={500} aria-invalid={!!fe.details} />
        <FieldError message={fe.details} />
      </div>
      <SubmitButton pending={pending} className="btn-secondary" pendingText="Lisan…">
        Lisa probleem
      </SubmitButton>
    </form>
  );
}
