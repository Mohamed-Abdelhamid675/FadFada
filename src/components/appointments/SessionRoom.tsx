"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { services } from "@/core/container";
import { DomainError, type DomainErrorCode } from "@/core/errors/DomainError";
import type { Booking } from "@/core/models/Booking";
import type { CallRecord } from "@/core/models/CallRecord";
import { useCurrentPatient } from "@/hooks/useCurrentPatient";
import { useTranslator } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils/cn";
import { TherapistAvatar } from "../therapists/TherapistAvatar";
import { Button, ButtonLink } from "../ui/Button";
import { Card } from "../ui/Card";
import { useConfirm } from "../ui/ConfirmDialog";

/**
 * A placeholder session room. It has no real audio or video yet (that comes with the
 * video provider), but it records when the call starts and ends so it shows in the history.
 */
export function SessionRoom({ bookingId, testMode }: { bookingId: string; testMode: boolean }) {
  const tr = useTranslator();
  const t = tr.t.room;
  const router = useRouter();
  const { patient, ready } = useCurrentPatient();
  const confirm = useConfirm();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [call, setCall] = useState<CallRecord | null>(null);
  const [error, setError] = useState<DomainErrorCode | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [muted, setMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);

  // Open (or re-open) the call once we know who is signed in.
  useEffect(() => {
    if (!patient) return;
    try {
      setBooking(services.calls.getBookingFor(bookingId, patient) ?? null);
      setCall(services.calls.startCall(bookingId, patient, testMode));
    } catch (e) {
      if (e instanceof DomainError) setError(e.code);
      else throw e;
    }
  }, [patient, bookingId, testMode]);

  // Tick every second for the timer.
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!ready) return null;
  if (!patient || error || !booking || !call) {
    if (!patient || error) {
      return (
        <Card className="mx-auto max-w-lg text-center">
          <p className="mb-5">{error ? tr.t.booking.errors[error] : tr.t.bookings.signInNeeded}</p>
          <ButtonLink href={patient ? "/bookings" : "/signin"}>{patient ? t.back : tr.t.nav.signIn}</ButtonLink>
        </Card>
      );
    }
    return null;
  }

  const therapist = services.therapists.getById(booking.therapistId);
  const seconds = Math.max(0, Math.floor((now.getTime() - call.startedAt.getTime()) / 1000));
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const isAudio = booking.mode === "audio";

  const end = async () => {
    const ok = await confirm({ title: t.endConfirmTitle, message: t.endConfirm, confirmLabel: t.end, cancelLabel: t.stay, tone: "danger" });
    if (!ok) return;
    services.calls.endCall(call.id, "patient");
    router.push("/bookings?ended=1");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{tr.format(t.title, { name: therapist?.displayName(tr.locale) ?? "" })}</h1>
        <span className="flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700">
          <span className="size-2 animate-pulse rounded-full bg-red-600" />
          {t.live}
        </span>
      </div>

      <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-[2rem] bg-brand-900 text-white">
        <div className="text-center">
          {therapist && (
            <div className="mx-auto w-fit scale-125">
              <TherapistAvatar therapist={therapist} tr={tr} large />
            </div>
          )}
          <p className="mt-6 text-lg font-medium">{therapist?.displayName(tr.locale)}</p>
          {isAudio && <p className="mt-1 text-sm text-brand-200">{t.audioOnly}</p>}
        </div>
        <div className="absolute start-5 top-5 rounded-full bg-black/30 px-3 py-1 font-mono text-sm" dir="ltr">
          {clock}
        </div>
        {!isAudio && (
          <div className={cn("absolute bottom-5 end-5 flex h-24 w-36 items-center justify-center rounded-2xl text-xs", cameraOn ? "bg-brand-700" : "bg-black/40")}>
            {patient.displayName()}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="secondary" onClick={() => setMuted((m) => !m)}>
          {muted ? t.unmute : t.mute}
        </Button>
        {!isAudio && (
          <Button variant="secondary" onClick={() => setCameraOn((c) => !c)}>
            {cameraOn ? t.cameraOff : t.cameraOn}
          </Button>
        )}
        <Button onClick={end} className="bg-red-600 hover:bg-red-700">
          {t.end}
        </Button>
      </div>

      <p className="mx-auto max-w-2xl text-center text-sm text-muted">{t.notice}</p>
    </div>
  );
}
