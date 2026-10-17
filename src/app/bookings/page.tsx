import { Suspense } from "react";
import { AppointmentsPage } from "@/components/appointments/AppointmentsPage";

export default function BookingsPage() {
  return (
    <Suspense>
      <AppointmentsPage role="patient" />
    </Suspense>
  );
}
