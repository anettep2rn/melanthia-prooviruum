import type { SongStatus } from "@prisma/client";

export const STATUS_LABEL: Record<SongStatus, string> = {
  IDEA: "Idee",
  IN_PROGRESS: "Töös",
  READY: "Esinemisvalmis",
};

export const STATUS_ORDER: SongStatus[] = ["IDEA", "IN_PROGRESS", "READY"];

export const STATUS_STYLE: Record<SongStatus, string> = {
  IDEA: "border-lavender/40 bg-lavender/15 text-zinc-300",
  IN_PROGRESS: "border-indigo/70 bg-indigo/35 text-[#c3c4ff]",
  READY: "border-sage/50 bg-sage/15 text-sage",
};

// Rehearsal dates are stored as plain dates (UTC midnight), so format in UTC.
const dateFmt = new Intl.DateTimeFormat("et-EE", {
  weekday: "short",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const shortDateFmt = new Intl.DateTimeFormat("et-EE", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(d: Date) {
  return dateFmt.format(d);
}

export function formatShortDate(d: Date) {
  return shortDateFmt.format(d);
}

/** YYYY-MM-DD for <input type="date"> */
export function toDateInput(d: Date) {
  return d.toISOString().slice(0, 10);
}

/** Today as a UTC-midnight date, used to split upcoming and past rehearsals. */
export function todayUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

/** Estonian count with singular/plural form, e.g. count(1, "märkus", "märkust"). */
export function count(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}
