import Link from "next/link";
import type { Member, Rehearsal, Song, Task } from "@prisma/client";
import { setTaskDone } from "@/app/ulesanded/actions";
import { formatShortDate } from "@/lib/format";
import { CheckToggle } from "./CheckToggle";

export type TaskWithRelations = Task & {
  assignee: Member | null;
  song: Pick<Song, "id" | "title"> | null;
  targetRehearsal: Pick<Rehearsal, "id" | "date"> | null;
};

export function TaskItem({
  task,
  hideSong,
  hideRehearsal,
}: {
  task: TaskWithRelations;
  hideSong?: boolean;
  hideRehearsal?: boolean;
}) {
  const meta: React.ReactNode[] = [
    <span key="a">{task.assignee?.name ?? "Määramata"}</span>,
  ];
  if (!hideSong)
    meta.push(
      task.song ? (
        <Link key="s" href={`/lood/${task.song.id}`} className="underline-offset-2 hover:underline">
          {task.song.title}
        </Link>
      ) : (
        <span key="s">Kogu bänd</span>
      ),
    );
  if (!hideRehearsal && task.targetRehearsal)
    meta.push(
      <Link key="r" href={`/proovid/${task.targetRehearsal.id}`} className="underline-offset-2 hover:underline">
        Proov {formatShortDate(task.targetRehearsal.date)}
      </Link>,
    );

  return (
    <li className="flex items-start gap-1 py-1">
      <CheckToggle
        checked={task.done}
        action={setTaskDone.bind(null, task.id)}
        label={task.done ? `Märgi tegemata: ${task.description}` : `Märgi tehtuks: ${task.description}`}
      />
      <div className="min-w-0 flex-1 pt-2.5">
        <p className={`break-words ${task.done ? "text-zinc-500 line-through" : ""}`}>{task.description}</p>
        <p className="mt-0.5 flex flex-wrap gap-x-2 text-sm text-zinc-400">
          {meta.map((m, i) => (
            <span key={i} className="flex gap-2">
              {i > 0 && <span aria-hidden>·</span>}
              {m}
            </span>
          ))}
        </p>
      </div>
      <Link href={`/ulesanded/${task.id}`} className="btn-ghost min-w-11 px-2 text-sm text-zinc-400">
        Muuda
      </Link>
    </li>
  );
}
