"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { services } from "@/core/container";
import { DomainError, type DomainErrorCode } from "@/core/errors/DomainError";
import type { Booking } from "@/core/models/Booking";
import type { CallRecord } from "@/core/models/CallRecord";
import type { TranscriptLine, VideoRoomPass } from "@/core/video/VideoGateway";
import { useSessionViewer } from "@/hooks/useSessionViewer";
import { useTherapistDirectory } from "@/hooks/useTherapistDirectory";
import { useTranslator } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils/cn";
import { TherapistAvatar } from "../therapists/TherapistAvatar";
import { Button, ButtonLink } from "../ui/Button";
import { Card } from "../ui/Card";
import { useConfirm } from "../ui/ConfirmDialog";
import type { DailyCall } from "@/lib/video/daily";
import { DailyCallFrame } from "./DailyCallFrame";
import { InitialAvatar } from "./Counterpart";

/**
 * The session room. With Supabase it holds the real Daily video call and, for the provider,
 * collects the transcript for AI notes; in preview mode it is a placeholder that only records
 * when the call starts and ends. Works for both sides.
 */
export function SessionRoom({ bookingId, testMode }: { bookingId: string; testMode: boolean }) {
  const tr = useTranslator();
  useTherapistDirectory();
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
  const [pass, setPass] = useState<VideoRoomPass | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [transcribing, setTranscribing] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const transcript = useRef<TranscriptLine[]>([]);
  const callRef = useRef<DailyCall | null>(null);

  // Open (or re-open) the call once we know who is signed in.
  useEffect(() => {
    if (!viewer) return;
    void (async () => {
      try {
        const found = (await services.calls.getBooking(bookingId, viewer)) ?? null;
        setBooking(found);
        if (found) setClientName(await services.calls.clientNameFor(found));
        setCall(await services.calls.startCall(bookingId, viewer, testMode));
        if (services.video) {
          try {
            setPass(await services.video.joinRoom(bookingId));
          } catch (e) {
            setVideoError(e instanceof Error ? e.message : String(e));
          }
        }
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
    await callRef.current?.leave().catch(() => undefined);
    await services.calls.endCall(call.id, viewer);
    if (viewer.role !== "practitioner" || !pass) {
      router.push(`${viewer.appointmentsPath}?ended=1`);
      return;
    }
    // Providers go straight to the notes; with a transcript the AI writes a first draft.
    if (services.video && transcript.current.length > 0) {
      setFinishing(true);
      await services.video.draftNotes(booking.id, transcript.current).catch((e) => console.error("AI notes failed", e));
    }
    router.push(`/session/${booking.id}/notes`);
  };

  const toggleTranscription = () => {
    if (transcribing) callRef.current?.stopTranscription();
    else callRef.current?.startTranscription({ language: tr.locale, punctuate: true });
  };

  if (finishing) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <p className="font-medium">{t.writingNotes}</p>
        <p className="mt-2 text-sm text-muted">{t.writingNotesHint}</p>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{tr.format(t.title, { name: otherName })}</h1>
        <span className="flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700">
          <span className="size-2 animate-pulse rounded-full bg-red-600" />
          {t.live}
        </span>
      </div>

      {pass ? (
        <DailyCallFrame
          pass={pass}
          audioOnly={isAudio}
          transcribe={viewer.role === "practitioner"}
          language={tr.locale}
          transcript={transcript}
          onTranscribingChange={setTranscribing}
          onError={setVideoError}
          callRef={callRef}
        />
      ) : (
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
      )}

      {transcribing && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{viewer.role === "practitioner" ? t.transcribingProvider : t.transcribingClient}</p>}
      {videoError && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{tr.format(t.videoError, { reason: videoError })}</p>}

      <div className="flex flex-wrap items-center justify-center gap-3">
        {!pass && (
          <Button variant="secondary" onClick={() => setMuted((m) => !m)}>
            {muted ? t.unmute : t.mute}
          </Button>
        )}
        {!pass && !isAudio && (
          <Button variant="secondary" onClick={() => setCameraOn((c) => !c)}>
            {cameraOn ? t.cameraOff : t.cameraOn}
          </Button>
        )}
        {pass && viewer.role === "practitioner" && (
          <Button variant="secondary" onClick={toggleTranscription}>
            {transcribing ? t.stopNotes : t.startNotes}
          </Button>
        )}
        <Button onClick={end} className="bg-red-600 hover:bg-red-700">
          {t.end}
        </Button>
      </div>

      <p className="mx-auto max-w-2xl text-center text-sm text-muted">{pass ? t.privacyNotice : t.notice}</p>
    </div>
  );
}
