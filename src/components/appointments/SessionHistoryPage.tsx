"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { services } from "@/core/container";
import type { BookingStatus } from "@/core/models/Booking";
import type { SessionViewer } from "@/core/models/SessionViewer";
import type { SessionHistoryEntry } from "@/core/services/SessionCallService";
import { useSessionViewer } from "@/hooks/useSessionViewer";
import { useTranslator } from "@/i18n/LocaleProvider";
import { ButtonLink } from "../ui/Button";
import { Card } from "../ui/Card";
import { ChoiceGroup } from "../ui/form";
import { PageHeader } from "../ui/PageHeader";
import { SessionHistoryItem } from "./SessionHistoryItem";

type Filter = "all" | Exclude<BookingStatus, "confirmed">;
const FILTERS: Filter[] = ["all", "completed", "missed", "cancelled"];

/** Every past session, with a filter by status. Opened from "View full history" on My appointments, for clients and practitioners. */
export function SessionHistoryPage({ role }: { role: SessionViewer["role"] }) {
  const tr = useTranslator();
  const t = tr.t.bookings;
  const { viewer, ready } = useSessionViewer();
  const [history, setHistory] = useState<SessionHistoryEntry[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (viewer?.role !== role) return;
    void services.calls.historyFor(viewer).then((entries) => {
      setHistory(entries);
      setLoaded(true);
    });
  }, [viewer, role]);

  if (!ready) return null;
  if (!viewer || viewer.role !== role) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <p className="mb-4">{role === "patient" ? t.signInNeeded : tr.t.practitionerDashboard.signInNeeded}</p>
        <ButtonLink href="/signin">{tr.t.nav.signIn}</ButtonLink>
      </Card>
    );
  }

  if (!loaded) return null;

  const countFor = (f: Filter) => (f === "all" ? history.length : history.filter((h) => h.booking.displayStatus() === f).length);
  const shown = filter === "all" ? history : history.filter((h) => h.booking.displayStatus() === filter);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <Link href={viewer.appointmentsPath} className="text-sm text-brand-700 hover:underline">
        {t.backToAppointments}
      </Link>
      <PageHeader title={t.historyTitle} intro={t.historyIntro} />

      <ChoiceGroup
        value={filter}
        options={FILTERS.map((f) => ({
          value: f,
          label: `${f === "all" ? t.filterAll : t.status[f]} (${tr.number(countFor(f))})`,
        }))}
        onChange={setFilter}
      />

      {shown.length === 0 ? (
        <Card className="text-center text-muted">{history.length === 0 ? t.noHistory : t.noneForFilter}</Card>
      ) : (
        <ul className="space-y-3">
          {shown.map((entry) => (
            <SessionHistoryItem key={entry.booking.id} entry={entry} viewer={viewer} />
          ))}
        </ul>
      )}
    </div>
  );
}
