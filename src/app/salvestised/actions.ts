"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { removeStoredFiles } from "@/lib/storage";

export async function deleteRecording(id: string) {
  const rec = await db.recording.delete({ where: { id } });
  await removeStoredFiles([rec.storedName]);
  revalidatePath("/", "layout");
}
