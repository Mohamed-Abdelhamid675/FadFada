"use client";

import Link from "next/link";
import { Booking } from "@/core/models/Booking";
import type { SessionViewer } from "@/core/models/SessionViewer";
import { useTranslator } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils/cn";
import { Badge } from "../ui/Badge";
import { Button, ButtonLink } from "../ui/Button";
import { CalendarIcon } from "../ui/icons";
import { useCounterpart } from "./Counterpart";

/**
 * One upcoming session, with Join (when the room is open) and a test-call shortcut.
 * Clients can also cancel; `onCancel` is left out for practitioners.
 */
export function UpcomingSessionCard({
  booking,
  clientName,
  viewer,
  highlight = false,
  onCancel,
}: {
  booking: Booking;
  /** Shown to practitioners. */
  clientName: string;
  viewer: SessionViewer;
  highlight?: boolean;
  onCancel?: (b: Booking) => void;
}) {
  const tr = useTranslator();
  const t = tr.t.bookings;
  const other = useCounterpart(booking, viewer, clientName);
  const joinable = booking.isJoinable();

  return (
    <div className={cn("rounded-3xl p-6 ring-1", highlight ? "bg-brand-800 text-white ring-brand-800" : "bg-white shadow-soft ring-black/5")}>
      <div className="flex flex-wrap items-start gap-4">
        {other.avatar}
        <div className="min-w-0 flex-1">
          {highlight && <p className="text-sm font-medium text-brand-200">{t.nextTitle}</p>}
          <p className="mt-0.5 flex items-center gap-2 text-lg font-semibold">
            <CalendarIcon className="size-4 opacity-70" />
            {tr.date(booking.slot.start)} · {tr.time(booking.slot.start)}
          </p>
          <p className={cn("text-sm", highlight ? "text-brand-100" : "text-muted")}>
            {other.label} · {tr.format(tr.t.therapists.minutes, { n: booking.slot.durationMinutes })}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge tone={highlight ? "neutral" : "success"}>{t.status.confirmed}</Badge>
            <Badge tone={highlight ? "neutral" : "brand"}>{tr.t.booking.modeOptions[booking.mode]}</Badge>
          </div>
        </div>
      </div>

      <div className={cn("mt-5 flex flex-wrap items-center gap-3 border-t pt-5", highlight ? "border-white/15" : "border-black/5")}>
        {joinable ? (
          <ButtonLink href={`/session/${booking.id}`} variant={highlight ? "light" : "primary"}>
            {t.join}
          </ButtonLink>
        ) : (
          <p className={cn("text-sm", highlight ? "text-brand-100" : "text-muted")}>
            {tr.format(t.joinOpens, { n: Booking.JOIN_OPENS_MINUTES_BEFORE })}
          </p>
        )}
        <span className="flex-1" />
        {/* Preview only: lets testers try the session room at any time. */}
        {!joinable && (
          <Link
            href={`/session/${booking.id}?test=1`}
            title={t.testCallHint}
            className={cn(
              "rounded-full border border-dashed px-4 py-2 text-sm font-medium",
              highlight ? "border-white/40 text-white hover:bg-white/10" : "border-brand-300 text-brand-700 hover:bg-brand-50",
            )}
          >
            {t.testCall}
          </Link>
        )}
        {onCancel && booking.canCancel() && (
          <Button variant={highlight ? "outlineLight" : "danger"} size="sm" onClick={() => onCancel(booking)}>
            {t.cancel}
          </Button>
        )}
      </div>
    </div>
  );
}
