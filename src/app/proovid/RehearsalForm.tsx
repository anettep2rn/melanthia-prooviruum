"use client";

import { useMemo, useState } from "react";
import type { ActionState } from "@/lib/action-state";
import { useFormAction } from "@/lib/useFormAction";
import { FieldError, FormError } from "@/components/FormMessages";
import { SubmitButton } from "@/components/SubmitButton";

export type PlanSong = { id: string; title: string; statusLabel: string };
export type PlanIssue = { id: string; title: string; songId: string };
export type PlanTask = {
  id: string;
  description: string;
  assignee: string | null;
  songTitle: string | null;
  otherRehearsal: string | null; // label of another rehearsal it is currently targeted at
};

type Planned = { songId: string; focus: string };

export function RehearsalForm({
  action,
  songs,
  issues,
  tasks,
  initial,
  submitLabel,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  songs: PlanSong[];
  issues: PlanIssue[];
  tasks: PlanTask[];
  initial: { date: string; notes: string; songs: Planned[]; issueIds: string[]; taskIds: string[] };
  submitLabel: string;
}) {
  const { state, onSubmit, pending } = useFormAction(action);
  const fe = state.fieldErrors ?? {};

  const [planned, setPlanned] = useState<Planned[]>(initial.songs);
  const [issueIds, setIssueIds] = useState<Set<string>>(new Set(initial.issueIds));
  const [taskIds, setTaskIds] = useState<Set<string>>(new Set(initial.taskIds));

  const songById = useMemo(() => new Map(songs.map((s) => [s.id, s])), [songs]);
  const plannedIds = new Set(planned.map((p) => p.songId));
  const available = songs.filter((s) => !plannedIds.has(s.id));

  function addSong(songId: string) {
    setPlanned((p) => (p.some((x) => x.songId === songId) ? p : [...p, { songId, focus: "" }]));
  }
  function removeSong(songId: string) {
    setPlanned((p) => p.filter((x) => x.songId !== songId));
    // Issues belong to a song – drop those of the removed song.
    setIssueIds((set) => {
      const next = new Set(set);
      for (const i of issues) if (i.songId === songId) next.delete(i.id);
      return next;
    });
  }
  function move(index: number, dir: -1 | 1) {
    setPlanned((p) => {
      const j = index + dir;
      if (j < 0 || j >= p.length) return p;
      const next = [...p];
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });
  }
  function setFocus(songId: string, focus: string) {
    setPlanned((p) => p.map((x) => (x.songId === songId ? { ...x, focus } : x)));
  }
  function toggleIssue(issue: PlanIssue) {
    const adding = !issueIds.has(issue.id);
    setIssueIds((set) => {
      const next = new Set(set);
      if (adding) next.add(issue.id);
      else next.delete(issue.id);
      return next;
    });
    if (adding) addSong(issue.songId); // working on an issue means practising the song
  }
  function toggleTask(id: string) {
    setTaskIds((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // Issues grouped by song: songs in the plan first, then the rest.
  const issueGroups = useMemo(() => {
    const groups = new Map<string, PlanIssue[]>();
    for (const i of issues) groups.set(i.songId, [...(groups.get(i.songId) ?? []), i]);
    return [...groups.entries()].sort(([a], [b]) => {
      const ia = planned.findIndex((p) => p.songId === a);
      const ib = planned.findIndex((p) => p.songId === b);
      if (ia === -1 && ib === -1) return (songById.get(a)?.title ?? "").localeCompare(songById.get(b)?.title ?? "", "et");
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }, [issues, planned, songById]);

  return (
    <form onSubmit={onSubmit} className="space-y-8" noValidate>
      <input type="hidden" name="songs" value={JSON.stringify(planned)} />
      {[...issueIds].map((id) => (
        <input key={id} type="hidden" name="issueIds" value={id} />
      ))}
      {[...taskIds].map((id) => (
        <input key={id} type="hidden" name="taskIds" value={id} />
      ))}

      <FormError message={state.error} />

      <section className="space-y-4">
        <div>
          <label htmlFor="date" className="label">
            Kuupäev *
          </label>
          <input
            id="date"
            name="date"
            type="date"
            required
            className="input"
            defaultValue={initial.date}
            aria-invalid={!!fe.date}
          />
          <FieldError message={fe.date} />
        </div>
        <div>
          <label htmlFor="notes" className="label">
            Üldmärkused (valikuline)
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={2}
            className="input"
            maxLength={1000}
            defaultValue={initial.notes}
            placeholder="nt Koht, eesmärk, kes toob mida"
            aria-invalid={!!fe.notes}
          />
          <FieldError message={fe.notes} />
        </div>
      </section>

      <section aria-labelledby="plan-songs">
        <h2 id="plan-songs" className="mb-1 text-lg font-semibold">
          Lood ja järjekord
        </h2>
        <p className="mb-3 text-sm text-zinc-400">Vali lood, sea järjekord nooltega ja kirjuta igale loole harjutamise fookus.</p>

        {planned.length === 0 ? (
          <p className="mb-3 rounded-lg border border-dashed border-zinc-800 px-4 py-6 text-center text-sm text-zinc-400">
            Kavas pole veel ühtegi lugu. Lisa lugusid allpool.
          </p>
        ) : (
          <ol className="mb-4 space-y-2">
            {planned.map((p, i) => {
              const song = songById.get(p.songId);
              return (
                <li key={p.songId} className="card p-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 shrink-0 text-center text-sm font-semibold text-accent">{i + 1}.</span>
                    <span className="min-w-0 flex-1 font-medium break-words">{song?.title ?? "Kustutatud lugu"}</span>
                    <button
                      type="button"
                      className="btn-ghost min-w-11 px-2"
                      onClick={() => move(i, -1)}
                      disabled={i === 0}
                      aria-label={`Liiguta üles: ${song?.title}`}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn-ghost min-w-11 px-2"
                      onClick={() => move(i, 1)}
                      disabled={i === planned.length - 1}
                      aria-label={`Liiguta alla: ${song?.title}`}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="btn-ghost min-w-11 px-2 text-zinc-500"
                      onClick={() => removeSong(p.songId)}
                      aria-label={`Eemalda kavast: ${song?.title}`}
                    >
                      ✕
                    </button>
                  </div>
                  <label className="sr-only" htmlFor={`focus-${p.songId}`}>
                    Fookus: {song?.title}
                  </label>
                  <input
                    id={`focus-${p.songId}`}
                    className="input mt-2"
                    value={p.focus}
                    onChange={(e) => setFocus(p.songId, e.target.value)}
                    maxLength={200}
                    placeholder="Fookus, nt sild ja lõpp"
                  />
                </li>
              );
            })}
          </ol>
        )}

        {songs.length === 0 ? (
          <p className="text-sm text-zinc-400">
            Lugusid pole veel lisatud. <a href="/lood/uus" className="text-accent underline">Lisa lugu</a>, et seda kavasse panna.
          </p>
        ) : available.length > 0 ? (
          <div>
            <p className="mb-2 text-sm font-medium text-zinc-300">Lisa kavasse:</p>
            <div className="flex flex-wrap gap-2">
              {available.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => addSong(s.id)}
                  className="chip border-zinc-800 text-zinc-300 hover:border-accent hover:text-accent"
                >
                  + {s.title} <span className="ml-1.5 text-xs text-zinc-500">{s.statusLabel}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-zinc-500">Kõik lood on kavas.</p>
        )}
      </section>

      <section aria-labelledby="plan-issues">
        <h2 id="plan-issues" className="mb-1 text-lg font-semibold">
          Lahendamata probleemid
        </h2>
        <p className="mb-3 text-sm text-zinc-400">
          Vali, millega selles proovis tegeleda. Kavast puuduva loo probleemi valimisel lisatakse ka lugu kavasse.
        </p>
        {issues.length === 0 ? (
          <p className="text-sm text-zinc-500">Lahendamata probleeme pole.</p>
        ) : (
          <div className="space-y-3">
            {issueGroups.map(([songId, list]) => (
              <fieldset key={songId} className="card p-3">
                <legend className="px-1 text-sm font-medium text-zinc-300">
                  {songById.get(songId)?.title}
                  {!plannedIds.has(songId) && <span className="ml-2 text-xs text-zinc-500">(pole kavas)</span>}
                </legend>
                {list.map((i) => (
                  <label key={i.id} className="flex min-h-11 cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={issueIds.has(i.id)}
                      onChange={() => toggleIssue(i)}
                      className="h-5 w-5 shrink-0 accent-[var(--color-accent)]"
                    />
                    <span className="break-words">{i.title}</span>
                  </label>
                ))}
              </fieldset>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="plan-tasks">
        <h2 id="plan-tasks" className="mb-1 text-lg font-semibold">
          Lõpetamata ülesanded
        </h2>
        <p className="mb-3 text-sm text-zinc-400">Valitud ülesanded seotakse selle prooviga.</p>
        {tasks.length === 0 ? (
          <p className="text-sm text-zinc-500">Lõpetamata ülesandeid pole.</p>
        ) : (
          <div className="card divide-y divide-zinc-800/70 px-3">
            {tasks.map((t) => (
              <label key={t.id} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
                <input
                  type="checkbox"
                  checked={taskIds.has(t.id)}
                  onChange={() => toggleTask(t.id)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-accent)]"
                />
                <span className="min-w-0">
                  <span className="block break-words">{t.description}</span>
                  <span className="block text-sm text-zinc-400">
                    {[t.assignee ?? "Määramata", t.songTitle ?? "Kogu bänd"].join(" · ")}
                  </span>
                  {t.otherRehearsal && !taskIds.has(t.id) && (
                    <span className="block text-xs text-zinc-500">Praegu seotud prooviga {t.otherRehearsal}</span>
                  )}
                </span>
              </label>
            ))}
          </div>
        )}
      </section>

      <div className="sticky bottom-20 z-10 sm:bottom-4">
        <SubmitButton pending={pending} className="btn-primary w-full shadow-lg shadow-black/40 sm:w-auto">{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
