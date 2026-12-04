import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ConfirmDelete } from "@/components/ConfirmDelete";
import { PageHeader } from "@/components/PageHeader";
import { deleteTask, updateTask } from "../actions";
import { taskFormOptions } from "../options";
import { TaskForm } from "../TaskForm";

export const metadata = { title: "Muuda ülesannet" };

export default async function EditTaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const task = await db.task.findUnique({ where: { id } });
  if (!task) notFound();
  const options = await taskFormOptions(task.targetRehearsalId);

  return (
    <>
      <PageHeader title="Muuda ülesannet" back={{ href: "/ulesanded", label: "Ülesanded" }} />
      <TaskForm
        action={updateTask.bind(null, task.id)}
        {...options}
        defaults={{
          description: task.description,
          assigneeId: task.assigneeId ?? undefined,
          songId: task.songId ?? undefined,
          targetRehearsalId: task.targetRehearsalId ?? undefined,
          done: task.done,
        }}
        showDone
        returnTo="/ulesanded"
        submitLabel="Salvesta muudatused"
      />
      <div className="mt-10 border-t border-zinc-800 pt-6">
        <ConfirmDelete
          action={deleteTask.bind(null, task.id, "/ulesanded")}
          title="Kustutada ülesanne?"
          message={<>Ülesanne „{task.description}“ kustutatakse jäädavalt.</>}
          label="Kustuta ülesanne"
        />
      </div>
    </>
  );
}
