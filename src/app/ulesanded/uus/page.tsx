import { PageHeader } from "@/components/PageHeader";
import { createTask } from "../actions";
import { taskFormOptions } from "../options";
import { TaskForm } from "../TaskForm";

export const metadata = { title: "Uus ülesanne" };

export default async function NewTaskPage({
  searchParams,
}: {
  searchParams: Promise<{ laul?: string; proov?: string }>;
}) {
  const { laul, proov } = await searchParams;
  const options = await taskFormOptions(proov);
  const songId = options.songs.some((s) => s.id === laul) ? laul : undefined;
  const rehearsalId = options.rehearsals.some((r) => r.id === proov) ? proov : undefined;
  const returnTo = songId ? `/lood/${songId}` : rehearsalId ? `/proovid/${rehearsalId}` : "/ulesanded";

  return (
    <>
      <PageHeader
        title="Uus ülesanne"
        back={{ href: returnTo, label: songId ? "Lugu" : rehearsalId ? "Proov" : "Ülesanded" }}
      />
      <TaskForm
        action={createTask}
        {...options}
        defaults={{ songId, targetRehearsalId: rehearsalId }}
        returnTo={returnTo}
        submitLabel="Lisa ülesanne"
      />
    </>
  );
}
