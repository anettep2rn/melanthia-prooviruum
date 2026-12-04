import { db } from "@/lib/db";
import { formatDate, todayUtc } from "@/lib/format";

/** Options for the task form. Includes the currently selected rehearsal even if it is in the past. */
export async function taskFormOptions(currentRehearsalId?: string | null) {
  const [members, songs, rehearsals] = await Promise.all([
    db.member.findMany({ orderBy: { name: "asc" } }),
    db.song.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
    db.rehearsal.findMany({
      where: {
        OR: [{ date: { gte: todayUtc() } }, ...(currentRehearsalId ? [{ id: currentRehearsalId }] : [])],
      },
      orderBy: { date: "asc" },
      select: { id: true, date: true },
    }),
  ]);
  return {
    members: members.map((m) => ({ id: m.id, label: m.name })),
    songs: songs.map((s) => ({ id: s.id, label: s.title })),
    rehearsals: rehearsals.map((r) => ({ id: r.id, label: formatDate(r.date) })),
  };
}
