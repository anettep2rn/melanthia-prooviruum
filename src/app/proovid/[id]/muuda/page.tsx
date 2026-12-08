import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { count, formatDate, toDateInput } from "@/lib/format";
import { ConfirmDelete } from "@/components/ConfirmDelete";
import { PageHeader } from "@/components/PageHeader";
import { deleteRehearsal, saveRehearsal } from "../../actions";
import { planOptions } from "../../planOptions";
import { RehearsalForm } from "../../RehearsalForm";

export const metadata = { title: "Muuda proovi" };

export default async function EditRehearsalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rehearsal = await db.rehearsal.findUnique({
    where: { id },
    include: {
      songs: { orderBy: { position: "asc" } },
      issues: { select: { issueId: true } },
      tasks: { select: { id: true } },
      _count: { select: { notesBySong: true } },
    },
  });
  if (!rehearsal) notFound();
  const options = await planOptions(id);

  return (
    <>
      <PageHeader title="Muuda proovi" back={{ href: `/proovid/${id}`, label: formatDate(rehearsal.date) }} />
      <RehearsalForm
        action={saveRehearsal.bind(null, id)}
        {...options}
        initial={{
          date: toDateInput(rehearsal.date),
          notes: rehearsal.notes ?? "",
          songs: rehearsal.songs.map((s) => ({ songId: s.songId, focus: s.focus ?? "" })),
          issueIds: rehearsal.issues.map((i) => i.issueId),
          taskIds: rehearsal.tasks.map((t) => t.id),
        }}
        submitLabel="Salvesta muudatused"
      />

      <div className="mt-10 border-t border-zinc-800 pt-6">
        <h2 className="font-semibold">Kustuta proov</h2>
        <p className="mt-1 mb-3 text-sm text-zinc-400">
          {rehearsal._count.notesBySong > 0
            ? `Koos prooviga kustutatakse ${count(rehearsal._count.notesBySong, "märkus", "märkust")} ka lugude ajaloost.`
            : "Proovil pole märkmeid."} Lood, probleemid ja
          ülesanded jäävad alles.
        </p>
        <ConfirmDelete
          action={deleteRehearsal.bind(null, id)}
          title="Kustutada proov?"
          message={
            <>
              Proov {formatDate(rehearsal.date)}, selle märkmed ja ainult selle prooviga seotud salvestised kustutatakse jäädavalt. Seda ei saa tagasi võtta.
            </>
          }
          label="Kustuta proov"
        />
      </div>
    </>
  );
}
