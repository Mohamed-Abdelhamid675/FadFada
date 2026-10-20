"use client";

import { useEffect, useRef, useState } from "react";
import type { TranscriptLine, VideoRoomPass } from "@/core/video/VideoGateway";
import { loadDaily, type DailyCall } from "@/lib/video/daily";

/**
 * The live Daily video call inside the session page. For the provider it also starts
 * transcription (when allowed) and collects what is said into `transcript`.
 */
export function DailyCallFrame({
  pass,
  audioOnly,
  transcribe,
  language,
  transcript,
  onTranscribingChange,
  onError,
  callRef,
}: {
  pass: VideoRoomPass;
  audioOnly: boolean;
  /** Provider only: start transcription once joined. */
  transcribe: boolean;
  language: string;
  /** Filled in as people speak (provider side). */
  transcript: React.RefObject<TranscriptLine[]>;
  onTranscribingChange: (on: boolean) => void;
  onError: (message: string) => void;
  callRef: React.RefObject<DailyCall | null>;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let call: DailyCall | null = null;
    let cancelled = false;
    void (async () => {
      try {
        const Daily = await loadDaily();
        if (cancelled || !container.current) return;
        call = Daily.createFrame(container.current, {
          iframeStyle: { width: "100%", height: "100%", border: "0" },
          showLeaveButton: false,
          showFullscreenButton: true,
        });
        callRef.current = call;
        call
          .on("joined-meeting", () => {
            setReady(true);
            if (transcribe && pass.role === "practitioner") call?.startTranscription({ language, punctuate: true });
          })
          .on("transcription-started", () => onTranscribingChange(true))
          .on("transcription-stopped", () => onTranscribingChange(false))
          .on("transcription-error", () => onTranscribingChange(false))
          .on("transcription-message", (e) => {
            const text = typeof e.text === "string" ? e.text : "";
            if (!text.trim()) return;
            const isMe = e.participantId === call?.participants().local.session_id;
            const speaker = isMe ? pass.role : pass.role === "practitioner" ? "patient" : "practitioner";
            transcript.current.push({ speaker, text });
          })
          .on("error", (e) => onError(String(e.errorMsg ?? "Video error")));
        await call.join({ url: pass.url, token: pass.token, startVideoOff: audioOnly });
      } catch (e) {
        onError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      cancelled = true;
      callRef.current = null;
      void call?.destroy();
    };
    // The call is set up once per pass; the handlers read refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pass]);

  return (
    <div className="relative aspect-video overflow-hidden rounded-[2rem] bg-brand-900">
      <div ref={container} className="absolute inset-0" />
      {!ready && <div className="absolute inset-0 animate-pulse bg-brand-900/60" />}
    </div>
  );
}
