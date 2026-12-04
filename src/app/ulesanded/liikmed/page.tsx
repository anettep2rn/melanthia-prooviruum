import { db } from "@/lib/db";
import { ConfirmDelete } from "@/components/ConfirmDelete";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { addMember, deleteMember, renameMember } from "../actions";
import { AddMemberForm, RenameMemberForm } from "./MemberForms";

export const metadata = { title: "Bändiliikmed" };

export default async function MembersPage() {
  const members = await db.member.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { tasks: true } } },
  });

  return (
    <>
      <PageHeader title="Bändiliikmed" back={{ href: "/ulesanded", label: "Ülesanded" }}>
        <p className="mt-1 text-sm text-zinc-400">Liikmeid saab valida ülesannete vastutajaks.</p>
      </PageHeader>

      <div className="space-y-6">
        <AddMemberForm action={addMember} />

        {members.length === 0 ? (
          <EmptyState title="Liikmeid pole veel" text="Lisa bändiliikmete nimed, et saaksid neile ülesandeid määrata." />
        ) : (
          <ul className="card divide-y divide-zinc-800/70 px-3">
            {members.map((m) => (
              <li key={m.id} className="flex items-center gap-2 py-2">
                <RenameMemberForm action={renameMember.bind(null, m.id)} name={m.name} />
                <ConfirmDelete
                  action={deleteMember.bind(null, m.id)}
                  title="Eemaldada liige?"
                  message={
                    <>
                      „{m.name}“ eemaldatakse liikmete nimekirjast.
                      {m._count.tasks > 0 && ` Tema ${m._count.tasks === 1 ? "ülesanne jääb" : `${m._count.tasks} ülesannet jäävad`} alles vastutajata.`}
                    </>
                  }
                  label={<span aria-label={`Eemalda ${m.name}`}>✕</span>}
                  confirmLabel="Jah, eemalda"
                  className="btn-ghost min-w-11 px-2 text-zinc-500"
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
