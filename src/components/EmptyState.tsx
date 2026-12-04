import { Butterfly } from "./Butterfly";

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-lavender/25 px-6 py-10 text-center">
      <Butterfly className="mx-auto mb-3 h-10 w-14 text-lavender/60" />
      <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-zinc-100">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-400">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
