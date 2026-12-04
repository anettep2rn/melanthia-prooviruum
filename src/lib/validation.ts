import { z } from "zod";

/** Turns zod issues into { fieldName: "first message" }. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/** Empty or whitespace-only form values become undefined. */
export const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} võib olla kuni ${max} tähemärki.`)
    .transform((v) => (v === "" ? undefined : v))
    .optional();

export const requiredText = (max: number, label: string) =>
  z
    .string({ error: `${label} on kohustuslik.` })
    .trim()
    .min(1, `${label} on kohustuslik.`)
    .max(max, `${label} võib olla kuni ${max} tähemärki.`);

export const optionalId = z
  .string()
  .trim()
  .transform((v) => (v === "" ? undefined : v))
  .optional();

export const dateString = z
  .string({ error: "Kuupäev on kohustuslik." })
  .min(1, "Kuupäev on kohustuslik.")
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Vali korrektne kuupäev.")
  .refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), "Vali korrektne kuupäev.")
  .transform((v) => new Date(`${v}T00:00:00Z`));

/** Reads a form value as a string ("" when missing). */
export function str(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}
