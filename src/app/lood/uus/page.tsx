import { PageHeader } from "@/components/PageHeader";
import { createSong } from "../actions";
import { SongForm } from "../SongForm";

export const metadata = { title: "Uus lugu" };

export default function NewSongPage() {
  return (
    <>
      <PageHeader title="Uus lugu" back={{ href: "/lood", label: "Lood" }} />
      <SongForm action={createSong} submitLabel="Lisa lugu" />
    </>
  );
}
