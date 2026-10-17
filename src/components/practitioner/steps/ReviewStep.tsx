"use client";

import { PractitionerPolicy } from "@/core/policies/PractitionerPolicy";
import type { OnboardingStep } from "@/core/services/PractitionerOnboardingService";
import type { Declarations } from "@/core/models/PractitionerApplication";
import { useTranslator } from "@/i18n/LocaleProvider";
import type { StepProps } from "./types";

/** Step 6: a summary of everything entered, plus the declarations the applicant must accept. */
export function ReviewStep({ draft, update, errorFor, goTo }: StepProps & { goTo: (step: OnboardingStep) => void }) {
  const tr = useTranslator();
  const t = tr.t.onboarding;
  if (!draft.type) return null;
  const policy = PractitionerPolicy.for(draft.type);

  const sections: { step: OnboardingStep; rows: [string, string][] }[] = [
    { step: "type", rows: [[t.steps.type, t.type.options[draft.type].title]] },
    {
      step: "account",
      rows: [
        [t.account.fullNameAr, draft.fullNameAr],
        [t.account.fullNameEn, draft.fullNameEn],
        [t.account.phone, draft.phone],
        [t.account.email, draft.email],
      ],
    },
    {
      step: "profile",
      rows: [
        [t.profile.yearsExperience, draft.yearsExperience],
        [t.profile.languages, draft.languages.map((l) => tr.t.languageNames[l]).join(tr.locale === "ar" ? "، " : ", ")],
        [t.profile.specialties, draft.specialties.map((s) => tr.t.specialties[s]).join(tr.locale === "ar" ? "، " : ", ")],
      ],
    },
    {
      step: "credentials",
      rows: [
        [t.credentials.nationalId, draft.nationalId],
        ...policy.requiredFields().map((f): [string, string] => [t.credentials.fields[f].label, draft.credentials[f] ?? ""]),
      ],
    },
    {
      step: "documents",
      rows: policy.requiredDocuments().map((d): [string, string] => [t.documents.types[d], draft.documents[d]?.name ?? ""]),
    },
  ];

  const setDeclaration = (key: keyof Declarations, value: boolean) =>
    update({ declarations: { ...draft.declarations, [key]: value } });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">{t.review.title}</h2>
        <p className="mt-1 text-sm text-muted">{t.review.intro}</p>
      </div>

      {sections.map((section) => (
        <section key={section.step} className="rounded-2xl bg-sand-50 p-5 ring-1 ring-black/5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold">{t.steps[section.step]}</h3>
            <button type="button" onClick={() => goTo(section.step)} className="text-sm font-semibold text-brand-700 hover:underline">
              {t.review.edit}
            </button>
          </div>
          <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            {section.rows.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted">{label}</dt>
                <dd className="font-medium break-words">{value || "—"}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <section className="space-y-3">
        <h3 className="font-semibold">{t.review.declarationsTitle}</h3>
        {(Object.keys(draft.declarations) as (keyof Declarations)[]).map((key) => (
          <div key={key}>
            <label className="flex items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-black/10">
              <input
                type="checkbox"
                className="mt-1 size-4 shrink-0 accent-brand-700"
                checked={draft.declarations[key]}
                onChange={(e) => setDeclaration(key, e.target.checked)}
              />
              <span className="text-sm leading-relaxed">{t.review.declarations[key]}</span>
            </label>
            {errorFor(`declarations.${key}`) && <p className="mt-1 text-sm text-red-700">{errorFor(`declarations.${key}`)}</p>}
          </div>
        ))}
      </section>
    </div>
  );
}
