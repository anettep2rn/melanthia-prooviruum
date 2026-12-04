import { PageHeader } from "@/components/PageHeader";
import { toDateInput, todayUtc } from "@/lib/format";
import { saveRehearsal } from "../actions";
import { planOptions } from "../planOptions";
import { RehearsalForm } from "../RehearsalForm";

export const metadata = { title: "Planeeri proov" };

export default async function NewRehearsalPage() {
  const options = await planOptions();
  return (
    <>
      <PageHeader title="Planeeri proov" back={{ href: "/proovid", label: "Proovid" }} />
      <RehearsalForm
        action={saveRehearsal.bind(null, null)}
        {...options}
        initial={{ date: toDateInput(todayUtc()), notes: "", songs: [], issueIds: [], taskIds: [] }}
        submitLabel="Salvesta proov"
      />
    </>
  );
}
