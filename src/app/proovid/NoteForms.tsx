"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ActionState } from "@/lib/action-state";
import { useFormAction } from "@/lib/useFormAction";
import { ConfirmDelete } from "@/components/ConfirmDelete";
import { FieldError, FormError } from "@/components/FormMessages";
import { SubmitButton } from "@/components/SubmitButton";

type Action = (prev: ActionState, fd: FormData) => Promise<ActionState>;

export function AddNoteForm({ action, songTitle }: { action: Action; songTitle: string }) {
  const { state, onSubmit, pending } = useFormAction(action);
  const ref = useRef<HTMLFormElement>(null);
  const fieldId = useId();
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-2" noValidate>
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
      <SubmitButton pending={pending} className="btn-secondary w-full sm:w-auto" pendingText="Salvestan…">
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
  // Show the saved text right away, even before the refreshed page data arrives.
  const [saved, setSaved] = useState<{ from: string; to: string }>();
  const shown = saved && saved.from === text ? saved.to : text;
  if (editing)
    return (
      <NoteEditor
        initial={shown}
        updateAction={updateAction}
        onSaved={(to) => {
          setSaved({ from: text, to });
          setEditing(false);
        }}
        onCancel={() => setEditing(false)}
      />
    );

  return (
    <div className="group flex items-start gap-2">
      <p className="min-w-0 flex-1 whitespace-pre-wrap break-words pt-2.5">{shown}</p>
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

/** Mounted fresh each time editing opens, so earlier errors do not linger. */
function NoteEditor({
  initial,
  updateAction,
  onSaved,
  onCancel,
}: {
  initial: string;
  updateAction: Action;
  onSaved: (text: string) => void;
  onCancel: () => void;
}) {
  const fieldId = useId();
  const { state, onSubmit, pending } = useFormAction(async (prev: ActionState, fd: FormData) => {
    const res = await updateAction(prev, fd);
    if (res.ok) onSaved(String(fd.get("text") ?? "").trim());
    return res;
  });

  return (
    <form onSubmit={onSubmit} className="space-y-2" noValidate>
      <label className="sr-only" htmlFor={fieldId}>
        Muuda märkust
      </label>
      <textarea
        id={fieldId}
        name="text"
        rows={3}
        maxLength={2000}
        defaultValue={initial}
        className="input"
        autoFocus
        aria-invalid={!!state.fieldErrors?.text}
      />
      <FieldError message={state.fieldErrors?.text} />
      <FormError message={state.error} />
      <div className="flex gap-2">
        <SubmitButton pending={pending} className="btn-primary">
          Salvesta
        </SubmitButton>
        <button type="button" className="btn-ghost" onClick={onCancel}>
          Loobu
        </button>
      </div>
    </form>
  );
}
