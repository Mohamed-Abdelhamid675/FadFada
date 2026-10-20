"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { services } from "@/core/container";
import type { Booking } from "@/core/models/Booking";
import type { SessionViewer } from "@/core/models/SessionViewer";
import type { SessionHistoryEntry, SessionListItem } from "@/core/services/SessionCallService";
import { useSessionViewer } from "@/hooks/useSessionViewer";
import { useTherapistDirectory } from "@/hooks/useTherapistDirectory";
import { useTranslator } from "@/i18n/LocaleProvider";
import { ButtonLink } from "../ui/Button";
import { Card } from "../ui/Card";
import { useConfirm } from "../ui/ConfirmDialog";
import { PageHeader } from "../ui/PageHeader";
import { SessionHistoryItem } from "./SessionHistoryItem";
import { UpcomingSessionCard } from "./UpcomingSessionCard";

/** How many past sessions to show here; the rest are on the full history page. */
const HISTORY_PREVIEW = 5;

/**
 * "My appointments", for clients (/bookings) and practitioners (/practitioner/appointments):
 * next session, other upcoming sessions, and the latest past sessions with their calls.
 */
export function AppointmentsPage({ role }: { role: SessionViewer["role"] }) {
  const tr = useTranslator();
  useTherapistDirectory();
  const t = tr.t.bookings;
  const params = useSearchParams();
  const { viewer, practitioner, ready } = useSessionViewer();
  const confirm = useConfirm();
  const [upcoming, setUpcoming] = useState<SessionListItem[]>([]);
  const [history, setHistory] = useState<SessionHistoryEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  const reload = useCallback(async () => {
    if (!viewer || viewer.role !== role) return;
    const [nextUpcoming, nextHistory] = await Promise.all([services.calls.upcomingFor(viewer), services.calls.historyFor(viewer)]);
    setUpcoming(nextUpcoming);
    setHistory(nextHistory);
    setLoaded(true);
  }, [viewer, role]);

  useEffect(() => {
    void reload();
  }, [reload]);

  if (!ready) return null;
  if (!viewer || viewer.role !== role) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <p className="mb-4">{role === "patient" ? t.signInNeeded : tr.t.practitionerDashboard.signInNeeded}</p>
        <ButtonLink href="/signin">{tr.t.nav.signIn}</ButtonLink>
      </Card>
    );
  }

  // Wait for the data, so the page doesn't flash "no sessions" first.
  if (!loaded) return null;

  const isClient = role === "patient";

  // Only clients cancel from here; practitioners' cancellation rules come later.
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
    await services.bookings.cancel(booking.id, viewer.id);
    await reload();
  };

  const completed = history.filter((h) => h.booking.displayStatus() === "completed");
  const stats = [
    { label: t.stats.completed, value: completed.length },
    { label: t.stats.minutes, value: completed.reduce((sum, h) => sum + h.totalMinutes, 0) },
    { label: t.stats.upcoming, value: upcoming.length },
  ];
  const [next, ...later] = upcoming;
  const banner = params.get("new") === "1" ? t.booked : params.get("ended") === "1" ? t.ended : null;
  const notLive = !isClient && !practitioner?.hasLiveProfile();
  const onCancel = isClient ? cancel : undefined;

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <PageHeader title={t.title} intro={isClient ? t.intro : t.practitionerIntro}>
        {isClient && (
          <ButtonLink href="/therapists" variant="secondary" className="mt-6">
            {t.bookAnother}
          </ButtonLink>
        )}
      </PageHeader>

      {banner && <p className="-mt-4 rounded-2xl bg-emerald-50 p-4 text-emerald-800 ring-1 ring-emerald-200">{banner}</p>}

      {notLive ? (
        <Card className="text-center text-muted">{t.notLive}</Card>
      ) : (
        <>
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
                <UpcomingSessionCard booking={next.booking} clientName={next.clientName} viewer={viewer} highlight onCancel={onCancel} />
                {later.map((item) => (
                  <UpcomingSessionCard key={item.booking.id} booking={item.booking} clientName={item.clientName} viewer={viewer} onCancel={onCancel} />
                ))}
              </>
            ) : (
              <Card className="text-center">
                <p className="text-muted">{t.noUpcoming}</p>
                {isClient && (
                  <ButtonLink href="/therapists" className="mt-4">
                    {t.find}
                  </ButtonLink>
                )}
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
                    <SessionHistoryItem key={entry.booking.id} entry={entry} viewer={viewer} />
                  ))}
                </ul>
                {history.length > HISTORY_PREVIEW && (
                  <div className="text-center">
                    <ButtonLink href={viewer.historyPath} variant="secondary">
                      {tr.format(t.viewAll, { n: history.length })}
                    </ButtonLink>
                  </div>
                )}
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
