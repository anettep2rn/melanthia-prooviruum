"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { removeStoredFiles } from "@/lib/storage";
import { GENERIC_ERROR, type ActionState } from "@/lib/action-state";
import { dateString, fieldErrors, optionalText, requiredText, str } from "@/lib/validation";

const plannedSong = z.object({
  songId: z.string().min(1),
  focus: z
    .string()
    .trim()
    .max(200, "Fookus võib olla kuni 200 tähemärki.")
    .transform((v) => (v === "" ? null : v)),
});

const rehearsalSchema = z.object({
  date: dateString,
  notes: optionalText(1000, "Üldmärkused"),
  songs: z
    .array(plannedSong)
    .refine((list) => new Set(list.map((s) => s.songId)).size === list.length, "Sama lugu on kavas mitu korda."),
  issueIds: z.array(z.string().min(1)),
  taskIds: z.array(z.string().min(1)),
});

function parse(fd: FormData) {
  let songs: unknown = [];
  try {
    songs = JSON.parse(str(fd, "songs") || "[]");
  } catch {
    songs = null;
  }
  return rehearsalSchema.safeParse({
    date: str(fd, "date"),
    notes: str(fd, "notes"),
    songs,
    issueIds: fd.getAll("issueIds").map(String),
    taskIds: fd.getAll("taskIds").map(String),
  });
}

export async function saveRehearsal(id: string | null, _prev: ActionState, fd: FormData): Promise<ActionState> {
  const parsed = parse(fd);
  if (!parsed.success) {
    const fe = fieldErrors(parsed.error);
    return { fieldErrors: fe, error: fe.songs ? "Lugude kava ei õnnestunud lugeda. Proovi uuesti." : undefined };
  }
  const d = parsed.data;
  const songIds = d.songs.map((s) => s.songId);

  let rehearsalId: string;
  try {
    rehearsalId = await db.$transaction(async (tx) => {
      const r = id
        ? await tx.rehearsal.update({ where: { id }, data: { date: d.date, notes: d.notes ?? null } })
        : await tx.rehearsal.create({ data: { date: d.date, notes: d.notes ?? null } });

      // Songs: remove dropped ones, then upsert in the chosen order.
      await tx.rehearsalSong.deleteMany({ where: { rehearsalId: r.id, songId: { notIn: songIds } } });
      for (const [position, s] of d.songs.entries()) {
        await tx.rehearsalSong.upsert({
          where: { rehearsalId_songId: { rehearsalId: r.id, songId: s.songId } },
          create: { rehearsalId: r.id, songId: s.songId, position, focus: s.focus },
          update: { position, focus: s.focus },
        });
      }

      // Practice issues chosen for this rehearsal.
      await tx.rehearsalIssue.deleteMany({ where: { rehearsalId: r.id } });
      if (d.issueIds.length)
        await tx.rehearsalIssue.createMany({
          data: d.issueIds.map((issueId) => ({ rehearsalId: r.id, issueId })),
          skipDuplicates: true,
        });

      // Tasks targeted at this rehearsal.
      await tx.task.updateMany({
        where: { targetRehearsalId: r.id, id: { notIn: d.taskIds } },
        data: { targetRehearsalId: null },
      });
      if (d.taskIds.length)
        await tx.task.updateMany({ where: { id: { in: d.taskIds } }, data: { targetRehearsalId: r.id } });

      return r.id;
    });
  } catch (e) {
    console.error(e);
    return {
      error: id
        ? "Proovi ei õnnestunud salvestada. Mõni valitud lugu või probleem võib olla vahepeal kustutatud – laadi leht uuesti."
        : GENERIC_ERROR,
    };
  }

  revalidatePath("/", "layout");
  redirect(`/proovid/${rehearsalId}`);
}

export async function deleteRehearsal(id: string) {
  // Recordings that belong only to this rehearsal would be left with nothing – remove them and their files.
  const orphans = await db.recording.findMany({ where: { rehearsalId: id, songId: null }, select: { storedName: true } });
  await db.$transaction([
    db.recording.deleteMany({ where: { rehearsalId: id, songId: null } }),
    db.rehearsal.delete({ where: { id } }),
  ]);
  await removeStoredFiles(orphans.map((r) => r.storedName));
  revalidatePath("/", "layout");
  redirect("/proovid");
}

/* ---------- Song notes written during a rehearsal ---------- */

const noteSchema = z.object({ text: requiredText(2000, "Märkus") });

export async function addNote(
  rehearsalId: string,
  songId: string,
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  const parsed = noteSchema.safeParse({ text: str(fd, "text") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  try {
    await db.songNote.create({ data: { rehearsalId, songId, text: parsed.data.text } });
  } catch (e) {
    console.error(e);
    return { error: "Märkust ei õnnestunud salvestada. Proovi uuesti." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function updateNote(id: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  const parsed = noteSchema.safeParse({ text: str(fd, "text") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  try {
    await db.songNote.update({ where: { id }, data: { text: parsed.data.text } });
  } catch (e) {
    console.error(e);
    return { error: "Märkust ei õnnestunud salvestada. Proovi uuesti." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteNote(id: string) {
  await db.songNote.delete({ where: { id } });
  revalidatePath("/", "layout");
}
