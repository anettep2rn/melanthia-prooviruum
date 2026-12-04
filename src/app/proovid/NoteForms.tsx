"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { initialState, type ActionState } from "@/lib/action-state";
import { ConfirmDelete } from "@/components/ConfirmDelete";
import { FieldError, FormError } from "@/components/FormMessages";
import { SubmitButton } from "@/components/SubmitButton";

type Action = (prev: ActionState, fd: FormData) => Promise<ActionState>;

export function AddNoteForm({ action, songTitle }: { action: Action; songTitle: string }) {
  const [state, formAction] = useActionState(action, initialState);
  const ref = useRef<HTMLFormElement>(null);
  const fieldId = useId();
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} action={formAction} className="space-y-2" noValidate>
      <label className="sr-only" htmlFor={fieldId}>
        Uus märkus: {songTitle}
      </label>
      <textarea
        id={fieldId}
        name="text"
        rows={2}
        maxLength={2000}
        className="input"
        placeholder="Kirjuta märkus…"
        aria-invalid={!!state.fieldErrors?.text}
      />
      <FieldError message={state.fieldErrors?.text} />
      <FormError message={state.error} />
      <SubmitButton className="btn-secondary w-full sm:w-auto" pendingText="Salvestan…">
        Lisa märkus
      </SubmitButton>
    </form>
  );
}

export function NoteItem({
  text,
  updateAction,
  deleteAction,
}: {
  text: string;
  updateAction: Action;
  deleteAction: () => Promise<unknown>;
}) {
  const [editing, setEditing] = useState(false);
  const fieldId = useId();
  const [state, formAction] = useActionState(async (prev: ActionState, fd: FormData) => {
    const res = await updateAction(prev, fd);
    if (res.ok) setEditing(false);
    return res;
  }, initialState);

  if (editing)
    return (
      <form action={formAction} className="space-y-2" noValidate>
        <label className="sr-only" htmlFor={fieldId}>
          Muuda märkust
        </label>
        <textarea
          id={fieldId}
          name="text"
          rows={3}
          maxLength={2000}
          defaultValue={text}
          className="input"
          autoFocus
          aria-invalid={!!state.fieldErrors?.text}
        />
        <FieldError message={state.fieldErrors?.text} />
        <FormError message={state.error} />
        <div className="flex gap-2">
          <SubmitButton className="btn-primary">Salvesta</SubmitButton>
          <button type="button" className="btn-ghost" onClick={() => setEditing(false)}>
            Loobu
          </button>
        </div>
      </form>
    );

  return (
    <div className="group flex items-start gap-2">
      <p className="min-w-0 flex-1 whitespace-pre-wrap break-words pt-2.5">{text}</p>
      <button type="button" className="btn-ghost px-2 text-sm text-zinc-400" onClick={() => setEditing(true)}>
        Muuda
      </button>
      <ConfirmDelete
        action={deleteAction}
        title="Kustutada märkus?"
        message="Märkus kustutatakse nii proovi kokkuvõttest kui ka loo ajaloost."
        label={<span aria-label="Kustuta märkus">✕</span>}
        className="btn-ghost min-w-11 px-2 text-zinc-500"
      />
    </div>
  );
}
