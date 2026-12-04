import Link from "next/link";
import type { SongStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { count, STATUS_LABEL, STATUS_ORDER } from "@/lib/format";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";

export const metadata = { title: "Lood" };

export default async function SongsPage({ searchParams }: { searchParams: Promise<{ staatus?: string }> }) {
  const { staatus } = await searchParams;
  const status = STATUS_ORDER.includes(staatus as SongStatus) ? (staatus as SongStatus) : undefined;

  const [songs, total] = await Promise.all([
    db.song.findMany({
      where: status ? { status } : undefined,
      orderBy: { title: "asc" },
      include: {
        _count: { select: { issues: { where: { resolved: false } }, tasks: { where: { done: false } } } },
      },
    }),
    db.song.count(),
  ]);

  const filters: { label: string; value?: SongStatus }[] = [
    { label: "Kõik" },
    ...STATUS_ORDER.map((s) => ({ label: STATUS_LABEL[s], value: s })),
  ];

  return (
    <>
      <PageHeader
        title="Lood"
        actions={
          <Link href="/lood/uus" className="btn-primary">
            + Uus lugu
          </Link>
        }
      />

      {total === 0 ? (
        <EmptyState
          title="Ühtegi lugu pole veel lisatud"
          text="Lisa esimene lugu, et saaksid seda proovidesse planeerida ja märkmeid koguda."
          action={
            <Link href="/lood/uus" className="btn-primary">
              Lisa lugu
            </Link>
          }
        />
      ) : (
        <>
          <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filtreeri staatuse järgi">
            {filters.map((f) => {
              const active = f.value === status;
              return (
                <Link
                  key={f.label}
                  href={f.value ? `/lood?staatus=${f.value}` : "/lood"}
                  aria-current={active ? "true" : undefined}
                  className={`chip shrink-0 ${active ? "border-accent bg-accent/10 text-accent" : "border-zinc-800 text-zinc-300 hover:border-zinc-600"}`}
                >
                  {f.label}
                </Link>
              );
            })}
          </div>

          {songs.length === 0 ? (
            <EmptyState title="Selle staatusega lugusid pole" text="Vali teine filter või muuda mõne loo staatust." />
          ) : (
            <ul className="space-y-2">
              {songs.map((s) => (
                <li key={s.id}>
                  <Link href={`/lood/${s.id}`} className="card flex items-center gap-3 p-4 transition hover:border-zinc-700">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{s.title}</p>
                      <p className="mt-0.5 text-sm text-zinc-400">
                        {[s.bpm && `${s.bpm} BPM`, s.tuning].filter(Boolean).join(" · ") || "—"}
                      </p>
                      {(s._count.issues > 0 || s._count.tasks > 0) && (
                        <p className="mt-1 text-xs text-zinc-500">
                          {s._count.issues > 0 && count(s._count.issues, "lahendamata probleem", "lahendamata probleemi")}
                          {s._count.issues > 0 && s._count.tasks > 0 && " · "}
                          {s._count.tasks > 0 && count(s._count.tasks, "avatud ülesanne", "avatud ülesannet")}
                        </p>
                      )}
                    </div>
                    <StatusBadge status={s.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
