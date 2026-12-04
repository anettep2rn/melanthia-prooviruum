import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { TaskItem } from "@/components/TaskItem";
import { AssigneeFilter } from "./AssigneeFilter";

export const metadata = { title: "Ülesanded" };

const STATES = [
  { value: "avatud", label: "Tegemata" },
  { value: "tehtud", label: "Tehtud" },
  { value: "koik", label: "Kõik" },
] as const;

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ liige?: string; olek?: string }>;
}) {
  const sp = await searchParams;
  const olek = STATES.some((s) => s.value === sp.olek) ? sp.olek! : "avatud";
  const liige = sp.liige ?? "";

  const where: Prisma.TaskWhereInput = {};
  if (olek === "avatud") where.done = false;
  if (olek === "tehtud") where.done = true;
  if (liige === "maaramata") where.assigneeId = null;
  else if (liige) where.assigneeId = liige;

  const [tasks, members, total] = await Promise.all([
    db.task.findMany({
      where,
      orderBy: [{ done: "asc" }, { createdAt: "desc" }],
      include: {
        assignee: true,
        song: { select: { id: true, title: true } },
        targetRehearsal: { select: { id: true, date: true } },
      },
    }),
    db.member.findMany({ orderBy: { name: "asc" } }),
    db.task.count(),
  ]);

  // Open tasks with the nearest target rehearsal first; tasks without one after them.
  const time = (t: (typeof tasks)[number]) => t.targetRehearsal?.date.getTime() ?? Number.POSITIVE_INFINITY;
  tasks.sort((a, b) => Number(a.done) - Number(b.done) || time(a) - time(b));

  const href = (o: string) => {
    const p = new URLSearchParams();
    if (liige) p.set("liige", liige);
    if (o !== "avatud") p.set("olek", o);
    return `/ulesanded${p.size ? `?${p}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title="Ülesanded"
        actions={
          <>
            <Link href="/ulesanded/liikmed" className="btn-secondary">
              Liikmed
            </Link>
            <Link href="/ulesanded/uus" className="btn-primary">
              + Uus
            </Link>
          </>
        }
      />

      {total === 0 ? (
        <EmptyState
          title="Ülesandeid pole veel"
          text="Lisa ülesanne kogu bändile või konkreetse looga seotult ja määra vastutaja."
          action={
            <Link href="/ulesanded/uus" className="btn-primary">
              Lisa ülesanne
            </Link>
          }
        />
      ) : (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
            <AssigneeFilter members={members} value={liige} />
            <div className="flex gap-2" role="group" aria-label="Filtreeri oleku järgi">
              {STATES.map((s) => (
                <Link
                  key={s.value}
                  href={href(s.value)}
                  aria-current={olek === s.value ? "true" : undefined}
                  className={`chip flex-1 justify-center sm:flex-none ${
                    olek === s.value ? "border-accent bg-accent/10 text-accent" : "border-zinc-800 text-zinc-300 hover:border-zinc-600"
                  }`}
                >
                  {s.label}
                </Link>
              ))}
            </div>
          </div>

          {tasks.length === 0 ? (
            <EmptyState
              title="Selle filtriga ülesandeid ei leitud"
              text={olek === "avatud" ? "Kõik on tehtud – tubli!" : "Proovi teist vastutajat või olekut."}
            />
          ) : (
            <ul className="card divide-y divide-zinc-800/70 px-2">
              {tasks.map((t) => (
                <TaskItem key={t.id} task={t} />
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
