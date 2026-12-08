import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { EmptyState } from "@/components/EmptyState";
import { IssueItem } from "@/components/IssueItem";
import { Recordings } from "@/components/Recordings";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { TaskItem } from "@/components/TaskItem";
import { addNote, deleteNote, updateNote } from "../actions";
import { AddNoteForm, NoteItem } from "../NoteForms";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await db.rehearsal.findUnique({ where: { id }, select: { date: true } });
  return { title: r ? `Proov ${formatDate(r.date)}` : "Proov" };
}

export default async function RehearsalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rehearsal = await db.rehearsal.findUnique({
    where: { id },
    include: {
      recordings: {
        orderBy: { createdAt: "desc" },
        include: { song: { select: { id: true, title: true } }, rehearsal: { select: { id: true, date: true } } },
      },
      songs: {
        orderBy: { position: "asc" },
        include: { song: { select: { id: true, title: true, status: true, bpm: true, tuning: true } } },
      },
      notesBySong: { orderBy: { createdAt: "asc" }, include: { song: { select: { id: true, title: true } } } },
      issues: { include: { issue: true }, orderBy: { issue: { createdAt: "asc" } } },
      tasks: {
        orderBy: [{ done: "asc" }, { createdAt: "asc" }],
        include: {
          assignee: true,
          song: { select: { id: true, title: true } },
          targetRehearsal: { select: { id: true, date: true } },
        },
      },
    },
  });
  if (!rehearsal) notFound();

  const plannedSongIds = new Set(rehearsal.songs.map((s) => s.songId));
  // Notes for songs that were later removed from the plan are still shown.
  const otherNotes = rehearsal.notesBySong.filter((n) => !plannedSongIds.has(n.songId));
  const generalTasks = rehearsal.tasks.filter((t) => !t.songId || !plannedSongIds.has(t.songId));

  return (
    <>
      <PageHeader
        title={formatDate(rehearsal.date)}
        back={{ href: "/proovid", label: "Proovid" }}
        actions={
          <Link href={`/proovid/${id}/muuda`} className="btn-secondary">
            Muuda kava
          </Link>
        }
      >
        {rehearsal.notes && <p className="mt-2 whitespace-pre-wrap text-zinc-300">{rehearsal.notes}</p>}
      </PageHeader>

      {rehearsal.songs.length === 0 ? (
        <EmptyState
          title="Kavas pole lugusid"
          text="Lisa lood, et saaksid proovi ajal märkmeid kirjutada."
          action={
            <Link href={`/proovid/${id}/muuda`} className="btn-primary">
              Lisa lood
            </Link>
          }
        />
      ) : (
        <ol className="space-y-4">
          {rehearsal.songs.map((rs, index) => {
            const notes = rehearsal.notesBySong.filter((n) => n.songId === rs.songId);
            const issues = rehearsal.issues.filter((ri) => ri.issue.songId === rs.songId).map((ri) => ri.issue);
            const tasks = rehearsal.tasks.filter((t) => t.songId === rs.songId);
            const meta = [rs.song.bpm && `${rs.song.bpm} BPM`, rs.song.tuning].filter(Boolean).join(" · ");
            return (
              <li key={rs.id} className="card p-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 text-lg font-semibold text-accent">{index + 1}.</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/lood/${rs.song.id}`} className="text-lg font-semibold break-words hover:underline">
                        {rs.song.title}
                      </Link>
                      <StatusBadge status={rs.song.status} />
                    </div>
                    {meta && <p className="text-sm text-zinc-400">{meta}</p>}
                    {rs.focus && (
                      <p className="mt-2 rounded-lg bg-zinc-800/60 px-3 py-2 text-sm">
                        <span className="font-medium text-accent">Fookus: </span>
                        {rs.focus}
                      </p>
                    )}
                  </div>
                </div>

                {issues.length > 0 && (
                  <div className="mt-3">
                    <h3 className="text-xs font-semibold tracking-wide text-zinc-500 uppercase">Probleemid</h3>
                    <ul className="divide-y divide-zinc-800/70">
                      {issues.map((i) => (
                        <IssueItem key={i.id} issue={i} />
                      ))}
                    </ul>
                  </div>
                )}

                {tasks.length > 0 && (
                  <div className="mt-3">
                    <h3 className="text-xs font-semibold tracking-wide text-zinc-500 uppercase">Ülesanded</h3>
                    <ul className="divide-y divide-zinc-800/70">
                      {tasks.map((t) => (
                        <TaskItem key={t.id} task={t} hideSong hideRehearsal />
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-3 border-t border-zinc-800 pt-3">
                  <h3 className="mb-1 text-xs font-semibold tracking-wide text-zinc-500 uppercase">Märkmed</h3>
                  {notes.length > 0 && (
                    <ul className="mb-3 divide-y divide-zinc-800/70">
                      {notes.map((n) => (
                        <li key={n.id} className="py-1">
                          <NoteItem
                            text={n.text}
                            updateAction={updateNote.bind(null, n.id)}
                            deleteAction={deleteNote.bind(null, n.id)}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                  <AddNoteForm action={addNote.bind(null, id, rs.songId)} songTitle={rs.song.title} />
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {otherNotes.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-2 text-lg font-semibold">Märkmed kavast eemaldatud lugudele</h2>
          <ul className="card divide-y divide-zinc-800/70 px-4">
            {otherNotes.map((n) => (
              <li key={n.id} className="py-2">
                <Link href={`/lood/${n.song.id}`} className="text-sm font-medium text-accent hover:underline">
                  {n.song.title}
                </Link>
                <NoteItem
                  text={n.text}
                  updateAction={updateNote.bind(null, n.id)}
                  deleteAction={deleteNote.bind(null, n.id)}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-8">
        <Recordings
          recordings={rehearsal.recordings}
          rehearsalId={id}
          songs={rehearsal.songs.map((rs) => ({ id: rs.song.id, title: rs.song.title }))}
        />
      </div>

      <section className="mt-8">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Muud ülesanded selleks prooviks</h2>
          <Link href={`/ulesanded/uus?proov=${id}`} className="btn-ghost text-sm">
            + Lisa
          </Link>
        </div>
        {generalTasks.length === 0 ? (
          <p className="text-sm text-zinc-400">Selle prooviga pole muid ülesandeid seotud.</p>
        ) : (
          <ul className="card divide-y divide-zinc-800/70 px-2">
            {generalTasks.map((t) => (
              <TaskItem key={t.id} task={t} hideRehearsal />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
