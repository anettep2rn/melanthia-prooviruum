import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { AUDIO_EXTENSIONS, AUDIO_TYPES, MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL, extensionOf } from "@/lib/audio";
import { audioDir, removeStoredFiles, storedPath } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (status: number, error: string) => Response.json({ error }, { status });

class TooLarge extends Error {}

/**
 * Upload one audio file. The raw file is the request body (no multipart), so large
 * recordings stream straight to disk without being held in memory.
 * Query: songId?, rehearsalId?, title?  Header: x-file-name (URI-encoded).
 */
export async function POST(request: Request) {
  const dir = audioDir();
  if (!dir) {
    return fail(503, "Salvestiste hoidla pole seadistatud. Lisa Railway's rakendusele Volume (vt README).");
  }

  const url = new URL(request.url);
  const songId = url.searchParams.get("songId") || null;
  const rehearsalId = url.searchParams.get("rehearsalId") || null;
  const title = (url.searchParams.get("title") ?? "").trim().slice(0, 200) || null;

  let fileName = "";
  try {
    fileName = decodeURIComponent(request.headers.get("x-file-name") ?? "").trim();
  } catch {
    // fall through to the validation below
  }
  fileName = fileName.replace(/[\\/]/g, "_").slice(0, 200);
  const ext = extensionOf(fileName);
  const mimeType = AUDIO_TYPES[ext];

  if (!songId && !rehearsalId) return fail(400, "Salvestis peab olema seotud loo või prooviga.");
  if (!fileName || !mimeType) {
    return fail(415, `Seda failitüüpi ei saa üles laadida. Lubatud: ${AUDIO_EXTENSIONS.join(", ")}.`);
  }
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_UPLOAD_BYTES) return fail(413, `Fail on liiga suur. Suurim lubatud suurus on ${MAX_UPLOAD_LABEL}.`);
  if (!request.body) return fail(400, "Fail on tühi.");

  const [song, rehearsal] = await Promise.all([
    songId ? db.song.findUnique({ where: { id: songId }, select: { id: true } }) : null,
    rehearsalId ? db.rehearsal.findUnique({ where: { id: rehearsalId }, select: { id: true } }) : null,
  ]);
  if ((songId && !song) || (rehearsalId && !rehearsal)) {
    return fail(404, "Lugu või proov on vahepeal kustutatud. Laadi leht uuesti.");
  }

  await fs.promises.mkdir(dir, { recursive: true });
  const storedName = `${randomUUID()}.${ext}`;
  const finalPath = storedPath(storedName);
  const tempPath = `${finalPath}.part`;

  let size = 0;
  const counter = new Transform({
    transform(chunk: Buffer, _enc, cb) {
      size += chunk.length;
      if (size > MAX_UPLOAD_BYTES) cb(new TooLarge());
      else cb(null, chunk);
    },
  });

  try {
    await pipeline(
      Readable.fromWeb(request.body as import("node:stream/web").ReadableStream),
      counter,
      fs.createWriteStream(tempPath),
    );
    if (size === 0) throw new Error("empty");
    await fs.promises.rename(tempPath, finalPath);
  } catch (e) {
    await fs.promises.unlink(tempPath).catch(() => {});
    if (e instanceof TooLarge) return fail(413, `Fail on liiga suur. Suurim lubatud suurus on ${MAX_UPLOAD_LABEL}.`);
    if (e instanceof Error && e.message === "empty") return fail(400, "Fail on tühi.");
    console.error("[upload]", e);
    return fail(500, "Üleslaadimine katkes. Kontrolli ühendust ja proovi uuesti.");
  }

  try {
    const rec = await db.recording.create({
      data: { title, fileName, storedName, mimeType, size, songId, rehearsalId },
    });
    revalidatePath("/", "layout");
    return Response.json({ id: rec.id }, { status: 201 });
  } catch (e) {
    console.error("[upload]", e);
    await removeStoredFiles([storedName]);
    return fail(500, "Salvestist ei õnnestunud salvestada. Proovi uuesti.");
  }
}
