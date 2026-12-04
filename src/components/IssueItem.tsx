import type { PracticeIssue } from "@prisma/client";
import { deleteIssue, setIssueResolved } from "@/app/lood/actions";
import { formatShortDate } from "@/lib/format";
import { CheckToggle } from "./CheckToggle";
import { ConfirmDelete } from "./ConfirmDelete";

export function IssueItem({ issue, songTitle }: { issue: PracticeIssue; songTitle?: string }) {
  return (
    <li className="flex items-start gap-1 py-1">
      <CheckToggle
        checked={issue.resolved}
        action={setIssueResolved.bind(null, issue.id)}
        label={issue.resolved ? `Märgi lahendamata: ${issue.title}` : `Märgi lahendatuks: ${issue.title}`}
      />
      <div className="min-w-0 flex-1 pt-2.5">
        <p className={`break-words ${issue.resolved ? "text-zinc-500 line-through" : ""}`}>
          {songTitle && <span className="text-zinc-400">{songTitle}: </span>}
          {issue.title}
        </p>
        {issue.details && <p className="mt-0.5 text-sm break-words text-zinc-400">{issue.details}</p>}
        {issue.resolved && issue.resolvedAt && (
          <p className="mt-0.5 text-xs text-zinc-500">Lahendatud {formatShortDate(issue.resolvedAt)}</p>
        )}
      </div>
      <ConfirmDelete
        action={deleteIssue.bind(null, issue.id)}
        title="Kustutada probleem?"
        message={<>Probleem „{issue.title}“ kustutatakse jäädavalt.</>}
        label={<span aria-label="Kustuta probleem">✕</span>}
        className="btn-ghost min-w-11 px-2 text-zinc-500"
      />
    </li>
  );
}
