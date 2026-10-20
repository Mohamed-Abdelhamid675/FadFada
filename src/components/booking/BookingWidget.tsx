"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { services } from "@/core/container";
import { DomainError, type DomainErrorCode } from "@/core/errors/DomainError";
import type { TimeSlot } from "@/core/models/TimeSlot";
import type { SessionMode } from "@/core/types";
import { useCurrentPatient } from "@/hooks/useCurrentPatient";
import { useTherapistDirectory } from "@/hooks/useTherapistDirectory";
import { useTranslator } from "@/i18n/LocaleProvider";
import { DateUtils } from "@/lib/utils/DateUtils";
import { Button, ButtonLink } from "../ui/Button";
import { Card } from "../ui/Card";
import { Chip, ChoiceGroup } from "../ui/form";

export function BookingWidget({ therapistId }: { therapistId: string }) {
  const tr = useTranslator();
  const t = tr.t.booking;
  const router = useRouter();
  const { patient, ready } = useCurrentPatient();
  const directoryVersion = useTherapistDirectory();
  const therapist = useMemo(() => services.therapists.getById(therapistId), [therapistId, directoryVersion]);

  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [dayKey, setDayKey] = useState<string | null>(null);
  const [slot, setSlot] = useState<TimeSlot | null>(null);
  const [mode, setMode] = useState<SessionMode>("video");
  const [error, setError] = useState<DomainErrorCode | null>(null);

  // Slots depend on "now" and on existing bookings, so we load them after the page opens.
  useEffect(() => {
    if (!therapist) return;
    void services.bookings.getAvailableSlots(therapist).then((available) => {
      setSlots(available);
      setDayKey(available[0] ? DateUtils.dayKey(available[0].start) : null);
    });
  }, [therapist]);

  // Start with the session type the patient chose in the intake.
  useEffect(() => {
    if (!patient) return;
    void services.intake.findForPatient(patient.id).then((intake) => {
      if (intake) setMode(intake.preferences.sessionMode);
    });
  }, [patient]);

  const days = useMemo(() => {
    const byDay = new Map<string, TimeSlot[]>();
    for (const s of slots) {
      const key = DateUtils.dayKey(s.start);
      byDay.set(key, [...(byDay.get(key) ?? []), s]);
    }
    return byDay;
  }, [slots]);

  if (!therapist) return null;

  const confirm = async () => {
    if (!slot) return;
    try {
      await services.bookings.book({ patient, therapistId, slotKey: slot.key, mode });
      router.push("/bookings?new=1");
    } catch (e) {
      if (e instanceof DomainError) setError(e.code);
      else throw e;
    }
  };

  return (
    <Card className="space-y-5">
      <h2 className="text-lg font-semibold">{t.title}</h2>

      {slots.length === 0 ? (
        <p className="text-sm text-muted">{t.noSlots}</p>
      ) : (
        <>
          <div>
            <p className="mb-2 text-sm font-medium">{t.pickDay}</p>
            <div className="flex flex-wrap gap-2">
              {[...days.entries()].map(([key, daySlots]) => (
                <Chip key={key} selected={key === dayKey} onClick={() => (setDayKey(key), setSlot(null))}>
                  {tr.shortDate(daySlots[0].start)}
                </Chip>
              ))}
            </div>
          </div>

          {dayKey && (
            <div>
              <p className="mb-2 text-sm font-medium">{t.pickTime}</p>
              <div className="flex flex-wrap gap-2">
                {days.get(dayKey)!.map((s) => (
                  <Chip key={s.key} selected={slot?.key === s.key} onClick={() => setSlot(s)}>
                    {tr.time(s.start)}
                  </Chip>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 text-sm font-medium">{t.mode}</p>
            <ChoiceGroup
              value={mode}
              options={(["video", "audio"] as const).map((v) => ({ value: v, label: t.modeOptions[v] }))}
              onChange={setMode}
            />
          </div>

          <div className="rounded-xl bg-sand-100 p-4 text-sm">
            {slot && (
              <p className="mb-1 font-medium">
                {tr.format(t.summary, { date: tr.date(slot.start), time: tr.time(slot.start), minutes: slot.durationMinutes })}
              </p>
            )}
            <p>
              {t.price}: <span className="font-semibold">{tr.price(therapist.priceEGP)}</span>
            </p>
            <p className="mt-2 text-xs text-muted">{t.paymentLater}</p>
          </div>

          {error && <p className="text-sm text-red-700">{t.errors[error]}</p>}

          {ready && !patient ? (
            <ButtonLink href="/signup/patient" className="w-full">
              {t.signUpToBook}
            </ButtonLink>
          ) : (
            <Button className="w-full" disabled={!slot} onClick={confirm}>
              {t.confirm}
            </Button>
          )}
        </>
      )}
    </Card>
  );
}
