"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { services } from "@/core/container";
import { Booking } from "@/core/models/Booking";
import { useCurrentPatient } from "@/hooks/useCurrentPatient";
import { useTranslator } from "@/i18n/LocaleProvider";
import { Badge } from "../ui/Badge";
import { Button, ButtonLink } from "../ui/Button";
import { Card } from "../ui/Card";
import { PageHeader } from "../ui/PageHeader";

export function MyBookings() {
  const tr = useTranslator();
  const t = tr.t.bookings;
  const justBooked = useSearchParams().get("new") === "1";
  const { patient, ready } = useCurrentPatient();
  const [bookings, setBookings] = useState<Booking[]>([]);

  const reload = useCallback(() => {
    setBookings(patient ? services.bookings.listForPatient(patient.id) : []);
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

  const cancel = (booking: Booking) => {
    if (!window.confirm(t.cancelConfirm)) return;
    services.bookings.cancel(booking.id, patient.id);
    reload();
  };

  const upcoming = bookings.filter((b) => b.isUpcoming());
  const others = bookings.filter((b) => !b.isUpcoming()).reverse();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title={t.title} />
      {justBooked && <p className="rounded-xl bg-emerald-50 p-4 text-emerald-800 ring-1 ring-emerald-200">{t.booked}</p>}

      {bookings.length === 0 ? (
        <Card className="text-center">
          <p className="mb-4 text-slate-600">{t.empty}</p>
          <ButtonLink href="/therapists">{t.find}</ButtonLink>
        </Card>
      ) : (
        <>
          <BookingList title={t.upcoming} bookings={upcoming} onCancel={cancel} />
          <BookingList title={t.past} bookings={others} onCancel={cancel} />
        </>
      )}
    </div>
  );
}

function BookingList({ title, bookings, onCancel }: { title: string; bookings: Booking[]; onCancel: (b: Booking) => void }) {
  const tr = useTranslator();
  const t = tr.t.bookings;
  if (bookings.length === 0) return null;

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {bookings.map((b) => {
        const therapist = services.therapists.getById(b.therapistId);
        return (
          <Card key={b.id} className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="font-semibold">
                {tr.date(b.slot.start)} · {tr.time(b.slot.start)}
              </p>
              {therapist && <p className="text-sm text-slate-600">{tr.format(t.with, { name: therapist.displayName(tr.locale) })}</p>}
              <div className="flex flex-wrap gap-1.5">
                <Badge tone={b.isActive() ? "success" : "neutral"}>{t.status[b.status]}</Badge>
                <Badge>{tr.t.booking.modeOptions[b.mode]}</Badge>
                <Badge tone="warning">
                  {t.payment[b.paymentStatus]} · {tr.price(b.priceEGP)}
                </Badge>
              </div>
              {b.isUpcoming() && <p className="text-xs text-slate-500">{t.joinSoon}</p>}
            </div>
            {b.isUpcoming() &&
              (b.canCancel() ? (
                <Button variant="danger" onClick={() => onCancel(b)}>
                  {t.cancel}
                </Button>
              ) : (
                <p className="text-xs text-slate-500">{tr.format(t.cancelRule, { n: Booking.FREE_CANCELLATION_HOURS })}</p>
              ))}
          </Card>
        );
      })}
    </section>
  );
}
