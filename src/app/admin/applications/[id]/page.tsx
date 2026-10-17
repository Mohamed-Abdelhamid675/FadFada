import { ApplicationReview } from "@/components/admin/ApplicationReview";

export default async function AdminApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ApplicationReview id={id} />;
}
