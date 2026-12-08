import Link from "next/link";
import { deleteRecording } from "@/app/salvestised/actions";
import { formatBytes } from "@/lib/audio";
import { formatShortDate } from "@/lib/format";
import { storageEnabled } from "@/lib/storage";
import { ConfirmDelete } from "./ConfirmDelete";
import { RecordingUpload } from "./RecordingUpload";

export type RecordingRow = {
  id: string;
  title: string | null;
  fileName: string;
  size: number;
  createdAt: Date;
  song: { id: string; title: string } | null;
  rehearsal: { id: string; date: Date } | null;
};

/** Recordings section with players and an upload form, used on song and rehearsal pages. */
export function Recordings({
  recordings,
  songId,
  rehearsalId,
  songs,
}: {
  recordings: RecordingRow[];
  songId?: string;
  rehearsalId?: string;
  songs?: { id: string; title: string }[];
}) {
  const enabled = storageEnabled();
  return (
    <section aria-labelledby="rec-h">
      <h2 id="rec-h" className="mb-2 text-lg font-semibold">
        Salvestised {recordings.length > 0 && <span className="text-zinc-500">({recordings.length})</span>}
      </h2>
      {recordings.length === 0 ? (
        <p className="mb-3 text-sm text-zinc-400">Salvestisi veel pole.</p>
      ) : (
        <ul className="mb-3 space-y-3">
          {recordings.map((r) => (
            <li key={r.id} className="card p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium break-words">{r.title || r.fileName}</p>
                  <p className="text-xs text-zinc-400">
                    {[
                      !songId && r.song && (
                        <Link key="s" href={`/lood/${r.song.id}`} className="text-accent hover:underline">
                          {r.song.title}
                        </Link>
                      ),
                      !rehearsalId && r.rehearsal && (
                        <Link key="r" href={`/proovid/${r.rehearsal.id}`} className="text-accent hover:underline">
                          proov {formatShortDate(r.rehearsal.date)}
                        </Link>
                      ),
                      r.title && <span key="f" className="break-all">{r.fileName}</span>,
                      <span key="z">{formatBytes(r.size)}</span>,
                      <span key="d">lisatud {formatShortDate(r.createdAt)}</span>,
                    ]
                      .filter(Boolean)
                      .flatMap((el, i) => (i === 0 ? [el] : [<span key={`sep${i}`}> · </span>, el]))}
                  </p>
                </div>
                <ConfirmDelete
                  action={deleteRecording.bind(null, r.id)}
                  title="Kustuta salvestis?"
                  message={
                    <>
                      Salvestis „{r.title || r.fileName}“ ja selle helifail kustutatakse jäädavalt.
                    </>
                  }
                  label={<span aria-label="Kustuta salvestis">✕</span>}
                  className="btn-ghost px-2 py-1 text-zinc-500 hover:text-red-300"
                />
              </div>
              {enabled && (
                <audio controls preload="none" src={`/api/recordings/${r.id}`} className="mt-2 w-full">
                  <a href={`/api/recordings/${r.id}`}>Kuula</a>
                </audio>
              )}
            </li>
          ))}
        </ul>
      )}
      {enabled ? (
        <details className="card p-4">
          <summary className="cursor-pointer text-sm font-medium text-zinc-300">+ Lisa salvestis</summary>
          <div className="mt-3">
            <RecordingUpload songId={songId} rehearsalId={rehearsalId} songs={songs} />
          </div>
        </details>
      ) : (
        <p className="card p-4 text-sm text-zinc-400">
          Helifailide üleslaadimine pole veel sisse lülitatud: rakendusele on vaja lisada Railway Volume (vt README).
        </p>
      )}
    </section>
  );
}
