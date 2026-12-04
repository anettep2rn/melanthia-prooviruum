"use client";


import type { ActionState } from "@/lib/action-state";
import { useFormAction } from "@/lib/useFormAction";
import { FieldError, FormError } from "@/components/FormMessages";
import { SubmitButton } from "@/components/SubmitButton";

type Option = { id: string; label: string };

export function TaskForm({
  action,
  members,
  songs,
  rehearsals,
  defaults,
  showDone,
  returnTo,
  submitLabel,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  members: Option[];
  songs: Option[];
  rehearsals: Option[];
  defaults: { description?: string; assigneeId?: string; songId?: string; targetRehearsalId?: string; done?: boolean };
  showDone?: boolean;
  returnTo: string;
  submitLabel: string;
}) {
  const { state, onSubmit, pending } = useFormAction(action);
  const fe = state.fieldErrors ?? {};

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <FormError message={state.error} />
      <input type="hidden" name="returnTo" value={returnTo} />

      <div>
        <label htmlFor="description" className="label">
          Kirjeldus *
        </label>
        <textarea
          id="description"
          name="description"
          rows={2}
          className="input"
          defaultValue={defaults.description}
          maxLength={300}
          placeholder="nt Õpi sillale teise hääle partii"
          aria-invalid={!!fe.description}
          autoFocus={!defaults.description}
        />
        <FieldError message={fe.description} />
      </div>

      <div>
        <label htmlFor="assigneeId" className="label">
          Vastutaja
        </label>
        <select id="assigneeId" name="assigneeId" className="input" defaultValue={defaults.assigneeId ?? ""}>
          <option value="">Määramata</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
        {members.length === 0 && (
          <p className="mt-1.5 text-sm text-zinc-400">
            Liikmeid pole veel lisatud – lisa need lehel <a href="/ulesanded/liikmed" className="text-accent underline">Bändiliikmed</a>.
          </p>
        )}
      </div>

      <div>
        <label htmlFor="songId" className="label">
          Lugu
        </label>
        <select id="songId" name="songId" className="input" defaultValue={defaults.songId ?? ""}>
          <option value="">Kogu bänd (pole looga seotud)</option>
          {songs.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="targetRehearsalId" className="label">
          Sihtproov (valikuline)
        </label>
        <select
          id="targetRehearsalId"
          name="targetRehearsalId"
          className="input"
          defaultValue={defaults.targetRehearsalId ?? ""}
        >
          <option value="">Pole määratud</option>
          {rehearsals.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      {showDone && (
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" name="done" defaultChecked={defaults.done} className="h-5 w-5 accent-[var(--color-accent)]" />
          <span>Tehtud</span>
        </label>
      )}

      <SubmitButton pending={pending}>{submitLabel}</SubmitButton>
    </form>
  );
}
