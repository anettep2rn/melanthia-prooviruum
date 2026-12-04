import { db } from "@/lib/db";
import { formatShortDate, STATUS_LABEL } from "@/lib/format";
import type { PlanIssue, PlanSong, PlanTask } from "./RehearsalForm";

/** Data needed to plan a rehearsal: all songs, unresolved issues and unfinished tasks. */
export async function planOptions(rehearsalId?: string) {
  const [songs, issues, tasks] = await Promise.all([
    db.song.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true, status: true } }),
    db.practiceIssue.findMany({
      where: rehearsalId
        ? { OR: [{ resolved: false }, { rehearsals: { some: { rehearsalId } } }] }
        : { resolved: false },
      orderBy: { createdAt: "asc" },
      select: { id: true, title: true, songId: true },
    }),
    db.task.findMany({
      where: rehearsalId ? { OR: [{ done: false }, { targetRehearsalId: rehearsalId }] } : { done: false },
      orderBy: { createdAt: "asc" },
      include: {
        assignee: { select: { name: true } },
        song: { select: { title: true } },
        targetRehearsal: { select: { id: true, date: true } },
      },
    }),
  ]);

  return {
    songs: songs.map<PlanSong>((s) => ({ id: s.id, title: s.title, statusLabel: STATUS_LABEL[s.status] })),
    issues: issues as PlanIssue[],
    tasks: tasks.map<PlanTask>((t) => ({
      id: t.id,
      description: t.description,
      assignee: t.assignee?.name ?? null,
      songTitle: t.song?.title ?? null,
      otherRehearsal:
        t.targetRehearsal && t.targetRehearsal.id !== rehearsalId ? formatShortDate(t.targetRehearsal.date) : null,
    })),
  };
}
