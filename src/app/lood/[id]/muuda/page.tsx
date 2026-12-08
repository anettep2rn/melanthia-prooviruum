import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { count } from "@/lib/format";
import { ConfirmDelete } from "@/components/ConfirmDelete";
import { PageHeader } from "@/components/PageHeader";
import { deleteSong, updateSong } from "../../actions";
import { SongForm } from "../../SongForm";

export const metadata = { title: "Muuda lugu" };

export default async function EditSongPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const song = await db.song.findUnique({
    where: { id },
    include: { _count: { select: { notes: true, issues: true, rehearsals: true } } },
  });
  if (!song) notFound();

  return (
    <>
      <PageHeader title="Muuda lugu" back={{ href: `/lood/${song.id}`, label: song.title }} />
      <SongForm action={updateSong.bind(null, song.id)} song={song} submitLabel="Salvesta muudatused" />

      <div className="mt-10 border-t border-zinc-800 pt-6">
        <h2 className="font-semibold">Kustuta lugu</h2>
        <p className="mt-1 mb-3 text-sm text-zinc-400">
          {[
            song._count.notes > 0 &&
              `Koos looga kustutatakse ${count(song._count.notes, "proovimärkus", "proovimärkust")}.`,
            song._count.issues > 0 &&
              `Kustutatakse ka ${count(song._count.issues, "harjutamist vajav probleem", "harjutamist vajavat probleemi")}.`,
            song._count.rehearsals > 0 &&
              `Lugu eemaldatakse ${song._count.rehearsals === 1 ? "ühe proovi" : `${song._count.rehearsals} proovi`} kavast.`,
            "Seotud ülesanded jäävad alles kogu bändi ülesannetena.",
          ]
            .filter(Boolean)
            .join(" ")}
        </p>
        <ConfirmDelete
          action={deleteSong.bind(null, song.id)}
          title="Kustutada lugu?"
          message={<>Lugu „{song.title}“, kõik selle märkmed ja ainult selle looga seotud salvestised kustutatakse jäädavalt. Seda ei saa tagasi võtta.</>}
          label="Kustuta lugu"
        />
      </div>
    </>
  );
}
