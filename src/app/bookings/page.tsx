import { Suspense } from "react";
import { MyBookings } from "@/components/booking/MyBookings";

export default function BookingsPage() {
  return (
    <Suspense>
      <MyBookings />
    </Suspense>
  );
}
