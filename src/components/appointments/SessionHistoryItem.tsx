"use client";

import type { BookingStatus } from "@/core/models/Booking";
import type { SessionViewer } from "@/core/models/SessionViewer";
import type { SessionHistoryEntry } from "@/core/services/SessionCallService";
import { useTranslator } from "@/i18n/LocaleProvider";
import { Badge } from "../ui/Badge";
import { ButtonLink } from "../ui/Button";
import { PhoneIcon } from "../ui/icons";
import { useCounterpart } from "./Counterpart";

const STATUS_TONE: Record<BookingStatus, "success" | "warning" | "neutral" | "danger"> = {
  confirmed: "success",
  completed: "success",
  missed: "warning",
  cancelled: "neutral",
};

/** One past session in the history, with every call that was held for it. */
export function SessionHistoryItem({ entry, viewer }: { entry: SessionHistoryEntry; viewer: SessionViewer }) {
  const tr = useTranslator();
  const t = tr.t.bookings;
  const { booking, calls, totalMinutes, clientName } = entry;
  const other = useCounterpart(booking, viewer, clientName);
  const status = booking.displayStatus();

  return (
    <li className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-black/5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">
            {tr.date(booking.slot.start)} · {tr.time(booking.slot.start)}
          </p>
          <p className="text-sm text-muted">{other.label}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge tone={STATUS_TONE[status]}>{t.status[status]}</Badge>
          <Badge>{tr.t.booking.modeOptions[booking.mode]}</Badge>
          <Badge tone="neutral">
            {t.payment[booking.paymentStatus]} · {tr.price(booking.priceEGP)}
          </Badge>
        </div>
      </div>

      {status !== "cancelled" && (
        <div className="mt-4 rounded-2xl bg-sand-50 p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{t.callsTitle}</p>
          {calls.length === 0 ? (
            <p className="text-sm text-muted">{t.noCalls}</p>
          ) : (
            <>
              <ul className="space-y-1.5">
                {calls.map((call, i) => (
                  <li key={call.id} className="flex items-center gap-2 text-sm">
                    <PhoneIcon className="size-4 text-brand-600" />
                    <span>
                      {tr.format(t.callLine, {
                        start: tr.time(call.startedAt),
                        end: call.endedAt ? tr.time(call.endedAt) : "…",
                        n: call.durationMinutes(),
                      })}
                    </span>
                    {i > 0 && <Badge tone="neutral">{t.reconnected}</Badge>}
                  </li>
                ))}
              </ul>
              {calls.length > 1 && <p className="mt-2 text-sm font-medium">{tr.format(t.totalTime, { n: totalMinutes })}</p>}
            </>
          )}
          <div className="mt-3">
            <ButtonLink href={`/session/${booking.id}/notes`} variant="secondary" size="sm">
              {tr.t.notes.link}
            </ButtonLink>
          </div>
        </div>
      )}
    </li>
  );
}
