"use client";

import { services } from "@/core/container";
import type { Booking } from "@/core/models/Booking";
import type { SessionViewer } from "@/core/models/SessionViewer";
import { useTherapistDirectory } from "@/hooks/useTherapistDirectory";
import { useTranslator } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils/cn";
import { TherapistAvatar } from "../therapists/TherapistAvatar";

/** "The other person" in a session: the therapist for a client, the client for a practitioner. */
export function useCounterpart(booking: Booking, viewer: SessionViewer, clientName: string) {
  const tr = useTranslator();
  useTherapistDirectory();
  if (viewer.role === "patient") {
    const therapist = services.therapists.getById(booking.therapistId);
    return {
      name: therapist?.displayName(tr.locale) ?? "",
      label: tr.format(tr.t.bookings.with, { name: therapist?.displayName(tr.locale) ?? "" }),
      avatar: therapist ? <TherapistAvatar therapist={therapist} tr={tr} /> : null,
    };
  }
  return {
    name: clientName,
    label: tr.format(tr.t.bookings.client, { name: clientName }),
    avatar: <InitialAvatar name={clientName} />,
  };
}

export function InitialAvatar({ name, large = false }: { name: string; large?: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-sand-200 font-bold text-sand-700",
        large ? "size-20 text-3xl" : "size-14 text-xl",
      )}
    >
      {name.trim().charAt(0).toUpperCase()}
    </div>
  );
}
