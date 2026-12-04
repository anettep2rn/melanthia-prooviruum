"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ActionState } from "@/lib/action-state";
import { useFormAction } from "@/lib/useFormAction";
import { FieldError, FormError } from "@/components/FormMessages";
import { SubmitButton } from "@/components/SubmitButton";

type Action = (prev: ActionState, fd: FormData) => Promise<ActionState>;

export function AddMemberForm({ action }: { action: Action }) {
  const { state, onSubmit, pending } = useFormAction(action);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-2" noValidate>
      <FormError message={state.error} />
      <label htmlFor="new-member" className="label">
        Lisa liige
      </label>
      <div className="flex gap-2">
        <input
          id="new-member"
          name="name"
          className="input"
          placeholder="Nimi"
          maxLength={60}
          aria-invalid={!!state.fieldErrors?.name}
        />
        <SubmitButton pending={pending} pendingText="Lisan…">Lisa</SubmitButton>
      </div>
      <FieldError message={state.fieldErrors?.name} />
    </form>
  );
}

export function RenameMemberForm({ action, name }: { action: Action; name: string }) {
  const [editing, setEditing] = useState(false);

  if (!editing)
    return (
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span className="min-w-0 flex-1 truncate">{name}</span>
        <button type="button" className="btn-ghost px-3 text-sm" onClick={() => setEditing(true)}>
          Muuda
        </button>
      </div>
    );

  // Mounted fresh each time, so errors from an earlier attempt do not linger.
  return <RenameEditor action={action} name={name} onClose={() => setEditing(false)} />;
}

function RenameEditor({ action, name, onClose }: { action: Action; name: string; onClose: () => void }) {
  const fieldId = useId();
  const { state, onSubmit, pending } = useFormAction(async (prev: ActionState, fd: FormData) => {
    const res = await action(prev, fd);
    if (res.ok) onClose();
    return res;
  });

  return (
    <form onSubmit={onSubmit} className="min-w-0 flex-1 space-y-1" noValidate>
      <div className="flex gap-2">
        <label className="sr-only" htmlFor={fieldId}>
          Nimi
        </label>
        <input
          id={fieldId}
          name="name"
          defaultValue={name}
          className="input"
          maxLength={60}
          autoFocus
          aria-invalid={!!state.fieldErrors?.name}
        />
        <SubmitButton pending={pending} className="btn-primary px-3">OK</SubmitButton>
        <button type="button" className="btn-ghost px-3" onClick={onClose}>
          Loobu
        </button>
      </div>
      <FieldError message={state.fieldErrors?.name} />
      <FormError message={state.error} />
    </form>
  );
}
