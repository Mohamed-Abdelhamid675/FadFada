"use client";

import { EgyptianNationalId } from "@/core/models/EgyptianNationalId";
import { PractitionerPolicy, type CredentialField } from "@/core/policies/PractitionerPolicy";
import { useTranslator } from "@/i18n/LocaleProvider";
import { Field, TextInput } from "../../ui/form";
import type { StepProps } from "./types";

/** Which kind of input each credential field uses. */
const INPUT_TYPE: Partial<Record<CredentialField, "date" | "year">> = {
  licenseExpiry: "date",
  certificationExpiry: "date",
  graduationYear: "year",
};

/** Step 4: national ID plus the licences this type of professional needs (decided by their policy). */
export function CredentialsStep({ draft, update, errorFor }: StepProps) {
  const tr = useTranslator();
  const t = tr.t.onboarding.credentials;
  if (!draft.type) return null;

  const fields = PractitionerPolicy.for(draft.type).requiredFields();
  const parsedId = EgyptianNationalId.parse(draft.nationalId);
  const setField = (field: CredentialField, value: string) => update({ credentials: { ...draft.credentials, [field]: value } });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">{t.title}</h2>
        <p className="mt-1 text-sm text-muted">{t.intro}</p>
      </div>

      <div className="rounded-2xl bg-sand-50 p-5 ring-1 ring-black/5">
        <Field label={t.nationalId} hint={t.nationalIdHint} error={errorFor("nationalId")}>
          <TextInput
            dir="ltr"
            inputMode="numeric"
            maxLength={17}
            value={draft.nationalId}
            onChange={(e) => update({ nationalId: e.target.value })}
            className="tracking-[0.2em]"
          />
        </Field>
        {parsedId && (
          <p className="mt-2 text-sm text-brand-700">
            {tr.format(t.idDetected, { date: tr.fullDate(parsedId.birthDate), governorate: tr.pick(parsedId.governorate) })}
          </p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((field) => {
          const label = t.fields[field];
          const kind = INPUT_TYPE[field];
          return (
            <Field key={field} label={label.label} hint={label.hint || undefined} error={errorFor(`credentials.${field}`)}>
              <TextInput
                type={kind === "date" ? "date" : "text"}
                inputMode={kind === "year" ? "numeric" : undefined}
                maxLength={kind === "year" ? 4 : undefined}
                value={draft.credentials[field] ?? ""}
                onChange={(e) => setField(field, e.target.value)}
              />
            </Field>
          );
        })}
      </div>
    </div>
  );
}
