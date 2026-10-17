"use client";

import { PractitionerOnboardingService } from "@/core/services/PractitionerOnboardingService";
import { LOCALES, SPECIALTIES, type Locale, type Specialty } from "@/core/types";
import { useTranslator } from "@/i18n/LocaleProvider";
import { Chip, Field, TextInput, inputClass } from "../../ui/form";
import type { StepProps } from "./types";

/** Toggles an item in a list: adds it if missing, removes it if present. */
function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

/** Step 3: experience, languages, areas of work and a public summary. */
export function ProfileStep({ draft, update, errorFor }: StepProps) {
  const tr = useTranslator();
  const t = tr.t.onboarding.profile;
  const min = PractitionerOnboardingService.MIN_BIO_LENGTH;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">{t.title}</h2>

      <div className="max-w-xs">
        <Field label={t.yearsExperience} error={errorFor("yearsExperience")}>
          <TextInput inputMode="numeric" value={draft.yearsExperience} onChange={(e) => update({ yearsExperience: e.target.value })} />
        </Field>
      </div>

      <ChipQuestion label={t.languages} error={errorFor("languages")}>
        {LOCALES.map((l: Locale) => (
          <Chip key={l} selected={draft.languages.includes(l)} onClick={() => update({ languages: toggle(draft.languages, l) })}>
            {tr.t.languageNames[l]}
          </Chip>
        ))}
      </ChipQuestion>

      <ChipQuestion label={t.specialties} error={errorFor("specialties")}>
        {SPECIALTIES.map((s: Specialty) => (
          <Chip key={s} selected={draft.specialties.includes(s)} onClick={() => update({ specialties: toggle(draft.specialties, s) })}>
            {tr.t.specialties[s]}
          </Chip>
        ))}
      </ChipQuestion>

      <Field label={t.bio} hint={tr.format(t.bioHint, { n: min })} error={errorFor("bio")}>
        <textarea className={`${inputClass} min-h-36`} value={draft.bio} onChange={(e) => update({ bio: e.target.value })} />
      </Field>
      <p className="-mt-4 text-end text-xs text-muted">
        {tr.number(draft.bio.trim().length)} / {tr.number(min)}
      </p>
    </div>
  );
}

function ChipQuestion({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
