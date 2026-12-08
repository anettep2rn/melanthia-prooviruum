import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate, todayUtc } from "@/lib/format";
import { EmptyState } from "@/components/EmptyState";
import { IssueForm } from "@/components/IssueForm";
import { IssueItem } from "@/components/IssueItem";
import { Recordings } from "@/components/Recordings";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { TaskItem } from "@/components/TaskItem";
import { addIssue } from "../actions";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await db.song.findUnique({ where: { id }, select: { title: true } });
  return { title: s?.title ?? "Lugu" };
}

export default async function SongPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const song = await db.song.findUnique({
    where: { id },
    include: {
      recordings: {
        orderBy: { createdAt: "desc" },
        include: { song: { select: { id: true, title: true } }, rehearsal: { select: { id: true, date: true } } },
      },
      issues: { orderBy: [{ resolved: "asc" }, { createdAt: "desc" }] },
      tasks: {
        orderBy: [{ done: "asc" }, { createdAt: "desc" }],
        include: { assignee: true, song: { select: { id: true, title: true } }, targetRehearsal: { select: { id: true, date: true } } },
      },
      notes: {
        include: { rehearsal: { select: { id: true, date: true } } },
        orderBy: [{ rehearsal: { date: "desc" } }, { createdAt: "asc" }],
      },
      rehearsals: {
        where: { rehearsal: { date: { gte: todayUtc() } } },
        include: { rehearsal: { select: { id: true, date: true } } },
        orderBy: { rehearsal: { date: "asc" } },
      },
    },
  });
  if (!song) notFound();

  const open = song.issues.filter((i) => !i.resolved);
  const resolved = song.issues.filter((i) => i.resolved);

  // Group notes by rehearsal (already sorted newest first).
  const noteGroups: { rehearsal: { id: string; date: Date }; notes: typeof song.notes }[] = [];
  for (const n of song.notes) {
    const last = noteGroups.at(-1);
    if (last && last.rehearsal.id === n.rehearsal.id) last.notes.push(n);
    else noteGroups.push({ rehearsal: n.rehearsal, notes: [n] });
  }

  const meta = [song.bpm && `${song.bpm} BPM`, song.tuning].filter(Boolean).join(" · ");

  return (
    <>
      <PageHeader
        title={song.title}
        back={{ href: "/lood", label: "Lood" }}
        actions={
          <Link href={`/lood/${song.id}/muuda`} className="btn-secondary">
            Muuda
          </Link>
        }
      >
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-zinc-400">
          <StatusBadge status={song.status} />
          {meta && <span>{meta}</span>}
        </div>
      </PageHeader>

      <div className="space-y-8">
        {song.demoUrl && (
          <a
            href={song.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="card flex items-center gap-3 p-4 transition hover:border-zinc-700"
          >
            <span aria-hidden className="text-xl text-accent">▶</span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium">Demo / salvestus</span>
              <span className="block truncate text-sm text-zinc-400">{song.demoNote || song.demoUrl}</span>
            </span>
            <span aria-hidden className="text-zinc-500">↗</span>
          </a>
        )}

        <Recordings recordings={song.recordings} songId={song.id} />

        {song.rehearsals.length > 0 && (
          <section>
            <h2 className="mb-2 text-sm font-semibold tracking-wide text-zinc-400 uppercase">Tulevased proovid</h2>
            <ul className="flex flex-wrap gap-2">
              {song.rehearsals.map((r) => (
                <li key={r.id}>
                  <Link href={`/proovid/${r.rehearsal.id}`} className="chip border-zinc-800 text-zinc-300 hover:border-zinc-600">
                    {formatDate(r.rehearsal.date)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="issues-h">
          <h2 id="issues-h" className="mb-2 text-lg font-semibold">
            Harjutamist vajab <span className="text-zinc-500">({open.length})</span>
          </h2>
          {open.length === 0 ? (
            <p className="mb-4 text-sm text-zinc-400">Lahendamata probleeme pole. 🎉</p>
          ) : (
            <ul className="mb-4 divide-y divide-zinc-800/70">
              {open.map((i) => (
                <IssueItem key={i.id} issue={i} />
              ))}
            </ul>
          )}
          <details className="card mb-3 p-4">
            <summary className="cursor-pointer text-sm font-medium text-zinc-300">+ Lisa probleem</summary>
            <div className="mt-3">
              <IssueForm action={addIssue.bind(null, song.id)} />
            </div>
          </details>
          {resolved.length > 0 && (
            <details>
              <summary className="cursor-pointer py-2 text-sm text-zinc-400">Lahendatud ({resolved.length})</summary>
              <ul className="divide-y divide-zinc-800/70">
                {resolved.map((i) => (
                  <IssueItem key={i.id} issue={i} />
                ))}
              </ul>
            </details>
          )}
        </section>

        <section aria-labelledby="tasks-h">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 id="tasks-h" className="text-lg font-semibold">
              Ülesanded
            </h2>
            <Link href={`/ulesanded/uus?laul=${song.id}`} className="btn-ghost text-sm">
              + Lisa ülesanne
            </Link>
          </div>
          {song.tasks.length === 0 ? (
            <p className="text-sm text-zinc-400">Selle looga pole ülesandeid seotud.</p>
          ) : (
            <ul className="divide-y divide-zinc-800/70">
              {song.tasks.map((t) => (
                <TaskItem key={t.id} task={t} hideSong />
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="notes-h">
          <h2 id="notes-h" className="mb-3 text-lg font-semibold">
            Proovimärkmed
          </h2>
          {noteGroups.length === 0 ? (
            <EmptyState
              title="Märkmeid veel pole"
              text="Märkmed lisatakse proovi lehel ja ilmuvad siia automaatselt koos proovi kuupäevaga."
            />
          ) : (
            <ol className="space-y-4 border-l border-zinc-800 pl-4">
              {noteGroups.map((g) => (
                <li key={g.rehearsal.id}>
                  <Link href={`/proovid/${g.rehearsal.id}`} className="text-sm font-medium text-accent hover:underline">
                    {formatDate(g.rehearsal.date)}
                  </Link>
                  <ul className="mt-1 space-y-1.5">
                    {g.notes.map((n) => (
                      <li key={n.id} className="whitespace-pre-wrap break-words text-zinc-200">
                        {n.text}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}
