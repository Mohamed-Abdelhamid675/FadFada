"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { services } from "@/core/container";
import type { IntakeAnswers } from "@/core/models/IntakeAnswers";
import type { TherapistMatch } from "@/core/services/MatchingService";
import { EMPTY_FILTERS, type TherapistFilters as Filters } from "@/core/services/TherapistSearchService";
import { useCurrentPatient } from "@/hooks/useCurrentPatient";
import { useTherapistDirectory } from "@/hooks/useTherapistDirectory";
import { useTranslator } from "@/i18n/LocaleProvider";
import { PageHeader } from "../ui/PageHeader";
import { TherapistCard } from "./TherapistCard";
import { TherapistFilters } from "./TherapistFilters";

function initialFilters(kindParam: string | null): Filters {
  const kind = kindParam === "therapist" || kindParam === "coach" ? kindParam : "any";
  return { ...EMPTY_FILTERS, kind };
}

export function TherapistDirectory() {
  const tr = useTranslator();
  const t = tr.t.therapists;
  const params = useSearchParams();
  const { patient, ready } = useCurrentPatient();
  const directoryVersion = useTherapistDirectory();
  const [filters, setFilters] = useState<Filters>(() => initialFilters(params.get("kind")));

  const [intake, setIntake] = useState<IntakeAnswers | undefined>(undefined);

  useEffect(() => {
    if (patient) void services.intake.findForPatient(patient.id).then(setIntake);
  }, [patient]);

  // With intake answers: rank by match. Without: plain search, best trusted first.
  const results: TherapistMatch[] = useMemo(() => {
    const found = services.therapists.search(filters);
    return intake ? services.matching.rank(found, intake) : found.map((therapist) => ({ therapist, score: 0, reasons: [] }));
  }, [filters, intake, directoryVersion]);

  return (
    <div className="space-y-6">
      <PageHeader title={t.title} intro={t.subtitle} />

      {ready && (
        <div className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
          {intake ? (
            <>
              <p>{t.matched}</p>
              {intake.suggestsClinicalNeed() && <p className="mt-1">{t.clinicalNote}</p>}
            </>
          ) : (
            <Link href={patient ? "/intake" : "/signup/patient"} className="underline">
              {t.takeIntake}
            </Link>
          )}
        </div>
      )}

      <TherapistFilters value={filters} onChange={setFilters} />

      <div className="flex items-center justify-between text-sm text-muted">
        <span>{tr.format(t.results, { count: results.length })}</span>
        <button type="button" onClick={() => setFilters(EMPTY_FILTERS)} className="text-brand-700 hover:underline">
          {t.clear}
        </button>
      </div>

      {results.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-muted ring-1 ring-black/10">{t.none}</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {results.map((m) => (
            <TherapistCard key={m.therapist.id} therapist={m.therapist} reasons={m.reasons} tr={tr} />
          ))}
        </div>
      )}
    </div>
  );
}
