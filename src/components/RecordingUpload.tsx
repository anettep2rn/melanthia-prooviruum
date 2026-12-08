"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AUDIO_ACCEPT, AUDIO_TYPES, MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL, extensionOf, formatBytes } from "@/lib/audio";
import { Spinner } from "./Spinner";

/**
 * Uploads one audio file straight to /api/recordings (raw body, so large files stream to disk)
 * and shows progress. Rehearsal pages pass `songs` so the clip can be tied to one song.
 */
export function RecordingUpload({
  songId,
  rehearsalId,
  songs,
}: {
  songId?: string;
  rehearsalId?: string;
  songs?: { id: string; title: string }[];
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [chosenSong, setChosenSong] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState(false);
  const xhrRef = useRef<XMLHttpRequest | null>(null);

  function pick(f: File | null) {
    setDone(false);
    setError(undefined);
    if (f && !AUDIO_TYPES[extensionOf(f.name)]) {
      setError("Seda failitüüpi ei saa üles laadida. Sobivad näiteks mp3, m4a, wav, ogg ja flac.");
      setFile(null);
      return;
    }
    if (f && f.size > MAX_UPLOAD_BYTES) {
      setError(`Fail on liiga suur (${formatBytes(f.size)}). Suurim lubatud suurus on ${MAX_UPLOAD_LABEL}.`);
      setFile(null);
      return;
    }
    setFile(f);
  }

  function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Vali helifail.");
      return;
    }
    setError(undefined);
    setDone(false);
    const params = new URLSearchParams();
    const sid = songId ?? chosenSong;
    if (sid) params.set("songId", sid);
    if (rehearsalId) params.set("rehearsalId", rehearsalId);
    if (title.trim()) params.set("title", title.trim());

    const xhr = new XMLHttpRequest();
    xhrRef.current = xhr;
    xhr.open("POST", `/api/recordings?${params}`);
    xhr.setRequestHeader("Content-Type", "application/octet-stream");
    xhr.setRequestHeader("x-file-name", encodeURIComponent(file.name));
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) setProgress(Math.round((ev.loaded / ev.total) * 100));
    };
    xhr.onload = () => {
      xhrRef.current = null;
      setProgress(null);
      if (xhr.status >= 200 && xhr.status < 300) {
        setFile(null);
        setTitle("");
        if (fileRef.current) fileRef.current.value = "";
        setDone(true);
        router.refresh();
      } else {
        let msg = "Üleslaadimine ebaõnnestus. Proovi uuesti.";
        try {
          msg = JSON.parse(xhr.responseText).error || msg;
        } catch {
          if (xhr.status === 413) msg = `Fail on liiga suur. Suurim lubatud suurus on ${MAX_UPLOAD_LABEL}.`;
        }
        setError(msg);
      }
    };
    xhr.onerror = () => {
      xhrRef.current = null;
      setProgress(null);
      setError("Üleslaadimine katkes. Kontrolli internetiühendust ja proovi uuesti.");
    };
    xhr.onabort = () => {
      xhrRef.current = null;
      setProgress(null);
    };
    setProgress(0);
    xhr.send(file);
  }

  const busy = progress !== null;

  return (
    <form onSubmit={upload} className="space-y-3" noValidate>
      <div>
        <label className="label" htmlFor="rec-file">
          Helifail
        </label>
        <input
          ref={fileRef}
          id="rec-file"
          type="file"
          accept={AUDIO_ACCEPT}
          disabled={busy}
          onChange={(e) => pick(e.target.files?.[0] ?? null)}
          aria-invalid={error && !file ? true : undefined}
          className="block w-full text-sm text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-800 file:px-3 file:py-2 file:text-zinc-100 hover:file:bg-zinc-700"
        />
        <p className="mt-1 text-xs text-zinc-500">
          mp3, m4a, wav, ogg, flac jm · kuni {MAX_UPLOAD_LABEL}
          {file && ` · valitud ${formatBytes(file.size)}`}
        </p>
      </div>

      {songs && songs.length > 0 && (
        <div>
          <label className="label" htmlFor="rec-song">
            Lugu
          </label>
          <select
            id="rec-song"
            className="input"
            value={chosenSong}
            onChange={(e) => setChosenSong(e.target.value)}
            disabled={busy}
          >
            <option value="">Kogu proov / mitu lugu</option>
            {songs.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="label" htmlFor="rec-title">
          Kirjeldus <span className="font-normal text-zinc-500">(valikuline)</span>
        </label>
        <input
          id="rec-title"
          className="input"
          maxLength={200}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={busy}
          placeholder="nt Läbimäng, 2. võte"
        />
      </div>

      {busy && (
        <div aria-live="polite">
          <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
            <div className="h-full bg-accent transition-[width]" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            {progress! < 100 ? `Laadin üles… ${progress}%` : "Salvestan…"}
          </p>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}
      {done && !busy && (
        <p role="status" className="text-sm text-accent">
          Salvestis lisatud.
        </p>
      )}

      <div className="flex gap-2">
        <button type="submit" className="btn-primary" disabled={busy || !file} aria-busy={busy}>
          {busy && <Spinner />}
          {busy ? "Laadin…" : "Laadi üles"}
        </button>
        {busy && (
          <button type="button" className="btn-secondary" onClick={() => xhrRef.current?.abort()}>
            Katkesta
          </button>
        )}
      </div>
    </form>
  );
}
