"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { services } from "@/core/container";
import type { Booking } from "@/core/models/Booking";
import type { SessionHistoryEntry } from "@/core/services/SessionCallService";
import { useCurrentPatient } from "@/hooks/useCurrentPatient";
import { useTranslator } from "@/i18n/LocaleProvider";
import { ButtonLink } from "../ui/Button";
import { useConfirm } from "../ui/ConfirmDialog";
import { Card } from "../ui/Card";
import { PageHeader } from "../ui/PageHeader";
import { SessionHistoryItem } from "./SessionHistoryItem";
import { UpcomingSessionCard } from "./UpcomingSessionCard";

/** How many past sessions to show here; the rest are on the full history page. */
const HISTORY_PREVIEW = 5;

/** The client's "My appointments" page: next session, other upcoming sessions, and the history of past sessions and calls. */
export function AppointmentsPage() {
  const tr = useTranslator();
  const t = tr.t.bookings;
  const params = useSearchParams();
  const { patient, ready } = useCurrentPatient();
  const confirm = useConfirm();
  const [upcoming, setUpcoming] = useState<Booking[]>([]);
  const [history, setHistory] = useState<SessionHistoryEntry[]>([]);

  const reload = useCallback(() => {
    if (!patient) return;
    setUpcoming(services.bookings.listForPatient(patient.id).filter((b) => b.isUpcoming()));
    setHistory(services.calls.historyForPatient(patient.id));
  }, [patient]);

  useEffect(reload, [reload]);

  if (!ready) return null;
  if (!patient) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <p className="mb-4">{t.signInNeeded}</p>
        <ButtonLink href="/signin">{tr.t.nav.signIn}</ButtonLink>
      </Card>
    );
  }

  const cancel = async (booking: Booking) => {
    const therapist = services.therapists.getById(booking.therapistId);
    const ok = await confirm({
      title: t.cancelConfirmTitle,
      message: tr.format(t.cancelConfirm, { name: therapist?.displayName(tr.locale) ?? "", date: tr.date(booking.slot.start) }),
      confirmLabel: t.cancelYes,
      cancelLabel: t.keep,
      tone: "danger",
    });
    if (!ok) return;
    services.bookings.cancel(booking.id, patient.id);
    reload();
  };

  const completed = history.filter((h) => h.booking.displayStatus() === "completed");
  const stats = [
    { label: t.stats.completed, value: completed.length },
    { label: t.stats.minutes, value: completed.reduce((sum, h) => sum + h.totalMinutes, 0) },
    { label: t.stats.upcoming, value: upcoming.length },
  ];
  const [next, ...later] = upcoming;
  const banner = params.get("new") === "1" ? t.booked : params.get("ended") === "1" ? t.ended : null;

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <PageHeader title={t.title} intro={t.intro}>
        <ButtonLink href="/therapists" variant="secondary" className="mt-6">
          {t.bookAnother}
        </ButtonLink>
      </PageHeader>

      {banner && <p className="-mt-4 rounded-2xl bg-emerald-50 p-4 text-emerald-800 ring-1 ring-emerald-200">{banner}</p>}

      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-3xl bg-white p-5 text-center shadow-soft ring-1 ring-black/5">
            <p className="text-3xl font-semibold text-brand-700">{tr.number(s.value)}</p>
            <p className="mt-1 text-sm text-muted">{s.label}</p>
          </div>
        ))}
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">{t.upcoming}</h2>
        {next ? (
          <>
            <UpcomingSessionCard booking={next} highlight onCancel={cancel} />
            {later.map((b) => (
              <UpcomingSessionCard key={b.id} booking={b} onCancel={cancel} />
            ))}
          </>
        ) : (
          <Card className="text-center">
            <p className="mb-4 text-muted">{t.noUpcoming}</p>
            <ButtonLink href="/therapists">{t.find}</ButtonLink>
          </Card>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">{t.past}</h2>
        {history.length === 0 ? (
          <Card className="text-center text-muted">{t.noHistory}</Card>
        ) : (
          <>
            <ul className="space-y-3">
              {history.slice(0, HISTORY_PREVIEW).map((entry) => (
                <SessionHistoryItem key={entry.booking.id} entry={entry} />
              ))}
            </ul>
            {history.length > HISTORY_PREVIEW && (
              <div className="text-center">
                <ButtonLink href="/bookings/history" variant="secondary">
                  {tr.format(t.viewAll, { n: history.length })}
                </ButtonLink>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
