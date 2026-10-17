import { SessionRoom } from "@/components/appointments/SessionRoom";

export default async function SessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ test?: string }>;
}) {
  const { id } = await params;
  const { test } = await searchParams;
  return <SessionRoom bookingId={id} testMode={test === "1"} />;
}
