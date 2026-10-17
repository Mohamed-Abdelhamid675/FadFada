import { Suspense } from "react";
import { AppointmentsPage } from "@/components/appointments/AppointmentsPage";

export default function PractitionerAppointmentsPage() {
  return (
    <Suspense>
      <AppointmentsPage role="practitioner" />
    </Suspense>
  );
}
