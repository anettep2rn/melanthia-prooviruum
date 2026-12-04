import { Spinner } from "@/components/Spinner";

export default function Loading() {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-zinc-400" role="status">
      <Spinner className="h-5 w-5" />
      <span>Laadin…</span>
    </div>
  );
}
