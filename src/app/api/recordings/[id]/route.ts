import fs from "node:fs";
import { Readable } from "node:stream";
import { db } from "@/lib/db";
import { storageEnabled, storedPath } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Streams a recording. Supports HTTP Range requests so players can seek. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!storageEnabled()) return new Response("Salvestiste hoidla pole seadistatud.", { status: 503 });

  const rec = await db.recording.findUnique({ where: { id } });
  if (!rec) return new Response("Salvestist ei leitud.", { status: 404 });

  const filePath = storedPath(rec.storedName);
  let total: number;
  try {
    total = (await fs.promises.stat(filePath)).size;
  } catch {
    return new Response("Helifail puudub hoidlast.", { status: 404 });
  }

  const headers: Record<string, string> = {
    "Content-Type": rec.mimeType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=3600",
    "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(rec.fileName)}`,
  };

  const range = request.headers.get("range");
  const match = range && /^bytes=(\d*)-(\d*)$/.exec(range);
  if (match) {
    let start = match[1] ? Number(match[1]) : NaN;
    let end = match[2] ? Number(match[2]) : total - 1;
    if (Number.isNaN(start)) {
      // suffix range: last N bytes
      start = Math.max(0, total - end);
      end = total - 1;
    }
    end = Math.min(end, total - 1);
    if (start > end || start >= total) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
    }
    const stream = fs.createReadStream(filePath, { start, end });
    return new Response(Readable.toWeb(stream) as ReadableStream, {
      status: 206,
      headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${total}`, "Content-Length": String(end - start + 1) },
    });
  }

  const stream = fs.createReadStream(filePath);
  return new Response(Readable.toWeb(stream) as ReadableStream, {
    status: 200,
    headers: { ...headers, "Content-Length": String(total) },
  });
}
