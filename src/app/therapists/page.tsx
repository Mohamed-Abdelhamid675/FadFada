import { Suspense } from "react";
import { TherapistDirectory } from "@/components/therapists/TherapistDirectory";

export default function TherapistsPage() {
  // Suspense is needed because the directory reads the page's ?query parameters.
  return (
    <Suspense>
      <TherapistDirectory />
    </Suspense>
  );
}
