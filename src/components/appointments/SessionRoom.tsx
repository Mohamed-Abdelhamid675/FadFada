"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { services } from "@/core/container";
import { DomainError, type DomainErrorCode } from "@/core/errors/DomainError";
import type { Booking } from "@/core/models/Booking";
import type { CallRecord } from "@/core/models/CallRecord";
import { useSessionViewer } from "@/hooks/useSessionViewer";
import { useTranslator } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils/cn";
import { TherapistAvatar } from "../therapists/TherapistAvatar";
import { Button, ButtonLink } from "../ui/Button";
import { Card } from "../ui/Card";
import { useConfirm } from "../ui/ConfirmDialog";
import { InitialAvatar } from "./Counterpart";

/**
 * A placeholder session room. It has no real audio or video yet (that comes with the
 * video provider), but it records when the call starts and ends so it shows in the history.
 * Works for both sides: the client sees the therapist, the practitioner sees the client.
 */
export function SessionRoom({ bookingId, testMode }: { bookingId: string; testMode: boolean }) {
  const tr = useTranslator();
  const t = tr.t.room;
  const router = useRouter();
  const { viewer, patient, practitioner, ready } = useSessionViewer();
  const confirm = useConfirm();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [call, setCall] = useState<CallRecord | null>(null);
  const [error, setError] = useState<DomainErrorCode | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [muted, setMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  const [clientName, setClientName] = useState("");

  // Open (or re-open) the call once we know who is signed in.
  useEffect(() => {
    if (!viewer) return;
    void (async () => {
      try {
        const found = (await services.calls.getBooking(bookingId, viewer)) ?? null;
        setBooking(found);
        if (found) setClientName(await services.calls.clientNameFor(found));
        setCall(await services.calls.startCall(bookingId, viewer, testMode));
      } catch (e) {
        if (e instanceof DomainError) setError(e.code);
        else throw e;
      }
    })();
  }, [viewer, bookingId, testMode]);

  // Tick every second for the timer.
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!ready) return null;
  if (!viewer || error || !booking || !call) {
    if (!viewer || error) {
      return (
        <Card className="mx-auto max-w-lg text-center">
          <p className="mb-5">{error ? tr.t.booking.errors[error] : tr.t.bookings.signInNeeded}</p>
          <ButtonLink href={viewer ? viewer.appointmentsPath : "/signin"}>{viewer ? t.back : tr.t.nav.signIn}</ButtonLink>
        </Card>
      );
    }
    return null;
  }

  // The other person in the call, and how to show them.
  const therapist = services.therapists.getById(booking.therapistId);
  const otherName = viewer.role === "patient" ? (therapist?.displayName(tr.locale) ?? "") : clientName;
  const otherAvatar =
    viewer.role === "patient" && therapist ? <TherapistAvatar therapist={therapist} tr={tr} large /> : <InitialAvatar name={otherName} large />;
  const myName = patient?.displayName() ?? practitioner?.displayName() ?? "";
  const seconds = Math.max(0, Math.floor((now.getTime() - call.startedAt.getTime()) / 1000));
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const isAudio = booking.mode === "audio";

  const end = async () => {
    const ok = await confirm({ title: t.endConfirmTitle, message: t.endConfirm, confirmLabel: t.end, cancelLabel: t.stay, tone: "danger" });
    if (!ok) return;
    await services.calls.endCall(call.id, viewer);
    router.push(`${viewer.appointmentsPath}?ended=1`);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{tr.format(t.title, { name: otherName })}</h1>
        <span className="flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700">
          <span className="size-2 animate-pulse rounded-full bg-red-600" />
          {t.live}
        </span>
      </div>

      <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-[2rem] bg-brand-900 text-white">
        <div className="text-center">
          <div className="mx-auto w-fit scale-125">{otherAvatar}</div>
          <p className="mt-6 text-lg font-medium">{otherName}</p>
          {isAudio && <p className="mt-1 text-sm text-brand-200">{t.audioOnly}</p>}
        </div>
        <div className="absolute start-5 top-5 rounded-full bg-black/30 px-3 py-1 font-mono text-sm" dir="ltr">
          {clock}
        </div>
        {!isAudio && (
          <div className={cn("absolute bottom-5 end-5 flex h-24 w-36 items-center justify-center rounded-2xl text-xs", cameraOn ? "bg-brand-700" : "bg-black/40")}>
            {myName}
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
