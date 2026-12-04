"use client";


import type { Song } from "@prisma/client";
import type { ActionState } from "@/lib/action-state";
import { useFormAction } from "@/lib/useFormAction";
import { STATUS_LABEL, STATUS_ORDER } from "@/lib/format";
import { FieldError, FormError } from "@/components/FormMessages";
import { SubmitButton } from "@/components/SubmitButton";

export function SongForm({
  action,
  song,
  submitLabel,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  song?: Song;
  submitLabel: string;
}) {
  const { state, onSubmit, pending } = useFormAction(action);
  const fe = state.fieldErrors ?? {};

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <FormError message={state.error} />

      <div>
        <label htmlFor="title" className="label">
          Pealkiri *
        </label>
        <input
          id="title"
          name="title"
          className="input"
          defaultValue={song?.title}
          required
          maxLength={120}
          aria-invalid={!!fe.title}
          aria-describedby={fe.title ? "title-err" : undefined}
          autoFocus={!song}
        />
        <FieldError id="title-err" message={fe.title} />
      </div>

      <fieldset>
        <legend className="label">Staatus *</legend>
        <div className="grid grid-cols-3 gap-2">
          {STATUS_ORDER.map((s) => (
            <label key={s} className="cursor-pointer">
              <input
                type="radio"
                name="status"
                value={s}
                defaultChecked={(song?.status ?? "IDEA") === s}
                className="peer sr-only"
              />
              <span className="flex min-h-11 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 px-2 text-center text-sm text-zinc-300 transition peer-checked:border-accent peer-checked:bg-accent/10 peer-checked:text-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent/40">
                {STATUS_LABEL[s]}
              </span>
            </label>
          ))}
        </div>
        <FieldError message={fe.status} />
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="bpm" className="label">
            BPM
          </label>
          <input
            id="bpm"
            name="bpm"
            type="number"
            inputMode="numeric"
            min={20}
            max={400}
            className="input"
            defaultValue={song?.bpm ?? ""}
            placeholder="nt 120"
            aria-invalid={!!fe.bpm}
          />
          <FieldError message={fe.bpm} />
        </div>
        <div>
          <label htmlFor="tuning" className="label">
            Häälestus
          </label>
          <input
            id="tuning"
            name="tuning"
            className="input"
            defaultValue={song?.tuning ?? ""}
            placeholder="nt Drop D"
            maxLength={40}
            aria-invalid={!!fe.tuning}
          />
          <FieldError message={fe.tuning} />
        </div>
      </div>

      <div className="card space-y-3 p-4">
        <p className="text-sm font-medium text-zinc-300">Demo või salvestus (valikuline)</p>
        <div>
          <label htmlFor="demoUrl" className="label">
            Link
          </label>
          <input
            id="demoUrl"
            name="demoUrl"
            type="url"
            inputMode="url"
            className="input"
            defaultValue={song?.demoUrl ?? ""}
            placeholder="https://…"
            aria-invalid={!!fe.demoUrl}
          />
          <FieldError message={fe.demoUrl} />
        </div>
        <div>
          <label htmlFor="demoNote" className="label">
            Lühikirjeldus või ajatempel
          </label>
          <input
            id="demoNote"
            name="demoNote"
            className="input"
            defaultValue={song?.demoNote ?? ""}
            placeholder="nt Proovisalvestus, sild algab 2:15"
            maxLength={200}
            aria-invalid={!!fe.demoNote}
          />
          <FieldError message={fe.demoNote} />
        </div>
      </div>

      <SubmitButton pending={pending}>{submitLabel}</SubmitButton>
    </form>
  );
}
