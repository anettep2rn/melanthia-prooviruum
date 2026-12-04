"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { GENERIC_ERROR, type ActionState } from "@/lib/action-state";
import { fieldErrors, optionalId, requiredText, str } from "@/lib/validation";

const taskSchema = z.object({
  description: requiredText(300, "Kirjeldus"),
  assigneeId: optionalId,
  songId: optionalId,
  targetRehearsalId: optionalId,
  done: z.boolean(),
  returnTo: z.string().optional(),
});

function parseTask(fd: FormData) {
  return taskSchema.safeParse({
    description: str(fd, "description"),
    assigneeId: str(fd, "assigneeId"),
    songId: str(fd, "songId"),
    targetRehearsalId: str(fd, "targetRehearsalId"),
    done: fd.get("done") === "on",
    returnTo: str(fd, "returnTo"),
  });
}

/** Only allow redirects to our own pages. */
function safeReturn(path: string | undefined) {
  return path && path.startsWith("/") && !path.startsWith("//") ? path : "/ulesanded";
}

function relationError(e: unknown): ActionState | undefined {
  if (e instanceof Prisma.PrismaClientKnownRequestError && (e.code === "P2003" || e.code === "P2025")) {
    return { error: "Valitud liige, lugu või proov on vahepeal kustutatud. Laadi leht uuesti ja vali uuesti." };
  }
}

export async function createTask(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const parsed = parseTask(fd);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const d = parsed.data;
  try {
    await db.task.create({
      data: {
        description: d.description,
        assigneeId: d.assigneeId ?? null,
        songId: d.songId ?? null,
        targetRehearsalId: d.targetRehearsalId ?? null,
      },
    });
  } catch (e) {
    console.error(e);
    return relationError(e) ?? { error: GENERIC_ERROR };
  }
  revalidatePath("/", "layout");
  redirect(safeReturn(d.returnTo));
}

export async function updateTask(id: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  const parsed = parseTask(fd);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const d = parsed.data;
  try {
    const current = await db.task.findUnique({ where: { id }, select: { done: true, doneAt: true } });
    if (!current) return { error: "Ülesannet ei leitud – see võib olla kustutatud." };
    await db.task.update({
      where: { id },
      data: {
        description: d.description,
        assigneeId: d.assigneeId ?? null,
        songId: d.songId ?? null,
        targetRehearsalId: d.targetRehearsalId ?? null,
        done: d.done,
        doneAt: d.done ? (current.doneAt ?? new Date()) : null,
      },
    });
  } catch (e) {
    console.error(e);
    return relationError(e) ?? { error: GENERIC_ERROR };
  }
  revalidatePath("/", "layout");
  redirect(safeReturn(d.returnTo));
}

export async function setTaskDone(id: string, done: boolean) {
  await db.task.update({ where: { id }, data: { done, doneAt: done ? new Date() : null } });
  revalidatePath("/", "layout");
}

export async function deleteTask(id: string, returnTo?: string) {
  await db.task.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect(safeReturn(returnTo));
}

/* ---------- Band members ---------- */

const memberSchema = z.object({ name: requiredText(60, "Nimi") });

function duplicateName(e: unknown) {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}

export async function addMember(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const parsed = memberSchema.safeParse({ name: str(fd, "name") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  try {
    await db.member.create({ data: { name: parsed.data.name } });
  } catch (e) {
    if (duplicateName(e)) return { fieldErrors: { name: "Selle nimega liige on juba olemas." } };
    console.error(e);
    return { error: GENERIC_ERROR };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function renameMember(id: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  const parsed = memberSchema.safeParse({ name: str(fd, "name") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  try {
    await db.member.update({ where: { id }, data: { name: parsed.data.name } });
  } catch (e) {
    if (duplicateName(e)) return { fieldErrors: { name: "Selle nimega liige on juba olemas." } };
    console.error(e);
    return { error: GENERIC_ERROR };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteMember(id: string) {
  await db.member.delete({ where: { id } });
  revalidatePath("/", "layout");
}
