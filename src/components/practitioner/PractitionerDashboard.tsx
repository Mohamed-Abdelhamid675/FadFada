"use client";

import { useEffect, useState } from "react";
import type { PractitionerApplication } from "@/core/models/PractitionerApplication";
import { services } from "@/core/container";
import { useSession } from "@/hooks/useCurrentPatient";
import { useTranslator } from "@/i18n/LocaleProvider";
import { ButtonLink } from "../ui/Button";
import { Card } from "../ui/Card";
import { CheckIcon } from "../ui/icons";
import { PageHeader } from "../ui/PageHeader";
import { ApplicationStatusBadge, DetailList, VerificationChecklist } from "./ApplicationParts";

/** What a therapist, doctor or coach sees after applying: their status and verification progress. */
export function PractitionerDashboard() {
  const tr = useTranslator();
  const t = tr.t.practitionerDashboard;
  const { practitioner, ready } = useSession();
  const [application, setApplication] = useState<PractitionerApplication | null | undefined>(undefined);

  useEffect(() => {
    if (!practitioner) return;
    void services.onboarding.findForPractitioner(practitioner.id).then((found) => setApplication(found ?? null));
  }, [practitioner]);

  if (!ready || (practitioner && application === undefined)) return null;
  if (!practitioner || !application) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <p className="mb-5">{t.signInNeeded}</p>
        <ButtonLink href="/signin">{tr.t.nav.signIn}</ButtonLink>
      </Card>
    );
  }

  const p = application.profile;
  const name = tr.locale === "ar" ? p.fullNameAr : p.fullNameEn;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader eyebrow={tr.format(t.welcome, { name })} title={t.title} />

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <ApplicationStatusBadge status={application.status} />
              <span className="text-sm text-muted">{tr.format(t.submittedOn, { date: tr.fullDate(application.submittedAt) })}</span>
            </div>
            <p className="mt-4 leading-relaxed">{t.statusText[application.status]}</p>
            {application.reviewNote && (
              <div className="mt-5 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-100">
                <p className="text-sm font-semibold text-amber-900">{t.noteTitle}</p>
                <p className="mt-1 text-sm text-amber-900/90">{application.reviewNote}</p>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="mb-4 text-lg font-semibold">{t.checksTitle}</h2>
            <VerificationChecklist application={application} />
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="mb-4 text-lg font-semibold">{t.detailsTitle}</h2>
            <DetailList
              rows={[
                [tr.t.onboarding.steps.type, tr.t.practitionerTypes[application.type]],
                [tr.t.onboarding.account.fullNameAr, p.fullNameAr],
                [tr.t.onboarding.account.fullNameEn, p.fullNameEn],
                [tr.t.onboarding.account.email, practitioner.email],
                [tr.t.onboarding.profile.yearsExperience, tr.number(p.yearsExperience)],
                [tr.t.onboarding.profile.specialties, p.specialties.map((s) => tr.t.specialties[s]).join(tr.locale === "ar" ? "، " : ", ")],
              ]}
            />
          </Card>
          <Card>
            <h2 className="mb-4 text-lg font-semibold">{t.documentsTitle}</h2>
            <ul className="space-y-2 text-sm">
              {application.policy.requiredDocuments().map((doc) => (
                <li key={doc} className="flex items-center gap-2">
                  <CheckIcon className="size-4 text-brand-600" />
                  {tr.t.onboarding.documents.types[doc]}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
