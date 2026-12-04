import type { SongStatus } from "@prisma/client";
import { STATUS_LABEL, STATUS_STYLE } from "@/lib/format";

export function StatusBadge({ status }: { status: SongStatus }) {
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}
