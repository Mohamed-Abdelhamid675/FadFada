import { SessionNotesPage } from "@/components/appointments/SessionNotesPage";

export default async function NotesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SessionNotesPage bookingId={id} />;
}
