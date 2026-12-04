import Link from "next/link";
import { db } from "@/lib/db";
import { count, formatDate, todayUtc } from "@/lib/format";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";

export const metadata = { title: "Proovid" };

export default async function RehearsalsPage() {
  const today = todayUtc();
  const include = {
    songs: { orderBy: { position: "asc" as const }, include: { song: { select: { title: true } } } },
    _count: { select: { notesBySong: true, tasks: { where: { done: false } } } },
  };
  const [upcoming, past] = await Promise.all([
    db.rehearsal.findMany({ where: { date: { gte: today } }, orderBy: { date: "asc" }, include }),
    db.rehearsal.findMany({ where: { date: { lt: today } }, orderBy: { date: "desc" }, include, take: 50 }),
  ]);

  const card = (r: (typeof upcoming)[number], highlight = false) => (
    <li key={r.id}>
      <Link
        href={`/proovid/${r.id}`}
        className={`card block p-4 transition hover:border-zinc-700 ${highlight ? "border-accent/40 bg-accent/5" : ""}`}
      >
        <p className="font-medium">{formatDate(r.date)}</p>
        <p className="mt-1 truncate text-sm text-zinc-400">
          {r.songs.length ? r.songs.map((s) => s.song.title).join(" · ") : "Lugusid pole valitud"}
        </p>
        {(r._count.notesBySong > 0 || r._count.tasks > 0) && (
          <p className="mt-1 text-xs text-zinc-500">
            {[
              r._count.notesBySong > 0 && count(r._count.notesBySong, "märkus", "märkust"),
              r._count.tasks > 0 && count(r._count.tasks, "avatud ülesanne", "avatud ülesannet"),
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
      </Link>
    </li>
  );

  return (
    <>
      <PageHeader
        title="Proovid"
        actions={
          <Link href="/proovid/uus" className="btn-primary">
            + Planeeri proov
          </Link>
        }
      />

      {upcoming.length === 0 && past.length === 0 ? (
        <EmptyState
          title="Proove pole veel planeeritud"
          text="Planeeri esimene proov: vali kuupäev, lood ja millele igas loos keskenduda."
          action={
            <Link href="/proovid/uus" className="btn-primary">
              Planeeri proov
            </Link>
          }
        />
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="mb-2 text-sm font-semibold tracking-wide text-zinc-400 uppercase">Tulevased</h2>
            {upcoming.length === 0 ? (
              <p className="text-sm text-zinc-400">Tulevasi proove pole planeeritud.</p>
            ) : (
              <ul className="space-y-2">{upcoming.map((r, i) => card(r, i === 0))}</ul>
            )}
          </section>
          {past.length > 0 && (
            <section>
              <h2 className="mb-2 text-sm font-semibold tracking-wide text-zinc-400 uppercase">Möödunud</h2>
              <ul className="space-y-2">{past.map((r) => card(r))}</ul>
            </section>
          )}
        </div>
      )}
    </>
  );
}
