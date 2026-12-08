"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { removeStoredFiles } from "@/lib/storage";
import { GENERIC_ERROR, type ActionState } from "@/lib/action-state";
import { fieldErrors, optionalText, requiredText, str } from "@/lib/validation";

const songSchema = z.object({
  title: requiredText(120, "Pealkiri"),
  bpm: z
    .string()
    .trim()
    .transform((v, ctx) => {
      if (v === "") return undefined;
      const n = Number(v);
      if (!Number.isInteger(n) || n < 20 || n > 400) {
        ctx.addIssue({ code: "custom", message: "BPM peab olema täisarv vahemikus 20–400." });
        return z.NEVER;
      }
      return n;
    }),
  tuning: optionalText(40, "Häälestus"),
  status: z.enum(["IDEA", "IN_PROGRESS", "READY"], { error: "Vali loo staatus." }),
  demoUrl: z
    .string()
    .trim()
    .transform((v, ctx) => {
      if (v === "") return undefined;
      try {
        const url = new URL(v);
        if (url.protocol === "http:" || url.protocol === "https:") return url.toString();
      } catch {}
      ctx.addIssue({ code: "custom", message: "Sisesta täielik link, mis algab https://" });
      return z.NEVER;
    }),
  demoNote: optionalText(200, "Lingi kirjeldus"),
});

function parseSong(fd: FormData) {
  return songSchema.safeParse({
    title: str(fd, "title"),
    bpm: str(fd, "bpm"),
    tuning: str(fd, "tuning"),
    status: str(fd, "status"),
    demoUrl: str(fd, "demoUrl"),
    demoNote: str(fd, "demoNote"),
  });
}

function toData(d: z.infer<typeof songSchema>) {
  return {
    title: d.title,
    bpm: d.bpm ?? null,
    tuning: d.tuning ?? null,
    status: d.status,
    demoUrl: d.demoUrl ?? null,
    demoNote: d.demoUrl ? (d.demoNote ?? null) : null,
  };
}

export async function createSong(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const parsed = parseSong(fd);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  let id: string;
  try {
    id = (await db.song.create({ data: toData(parsed.data) })).id;
  } catch (e) {
    console.error(e);
    return { error: GENERIC_ERROR };
  }
  revalidatePath("/", "layout");
  redirect(`/lood/${id}`);
}

export async function updateSong(id: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  const parsed = parseSong(fd);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  try {
    await db.song.update({ where: { id }, data: toData(parsed.data) });
  } catch (e) {
    console.error(e);
    return { error: "Lugu ei õnnestunud salvestada. Võib-olla on see vahepeal kustutatud." };
  }
  revalidatePath("/", "layout");
  redirect(`/lood/${id}`);
}

export async function deleteSong(id: string) {
  // Recordings that belong only to this song would be left with nothing – remove them and their files.
  const orphans = await db.recording.findMany({ where: { songId: id, rehearsalId: null }, select: { storedName: true } });
  await db.$transaction([
    db.recording.deleteMany({ where: { songId: id, rehearsalId: null } }),
    db.song.delete({ where: { id } }),
  ]);
  await removeStoredFiles(orphans.map((r) => r.storedName));
  revalidatePath("/", "layout");
  redirect("/lood");
}

/* ---------- Practice issues ---------- */

const issueSchema = z.object({
  title: requiredText(140, "Probleemi kirjeldus"),
  details: optionalText(500, "Lisainfo"),
});

export async function addIssue(songId: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  const parsed = issueSchema.safeParse({ title: str(fd, "title"), details: str(fd, "details") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  try {
    await db.practiceIssue.create({
      data: { songId, title: parsed.data.title, details: parsed.data.details ?? null },
    });
  } catch (e) {
    console.error(e);
    return { error: GENERIC_ERROR };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function setIssueResolved(id: string, resolved: boolean) {
  await db.practiceIssue.update({
    where: { id },
    data: { resolved, resolvedAt: resolved ? new Date() : null },
  });
  revalidatePath("/", "layout");
}

export async function deleteIssue(id: string) {
  await db.practiceIssue.delete({ where: { id } });
  revalidatePath("/", "layout");
}
