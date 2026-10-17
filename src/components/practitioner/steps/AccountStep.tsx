"use client";

import { useTranslator } from "@/i18n/LocaleProvider";
import { ChoiceGroup, Field, TextInput } from "../../ui/form";
import type { StepProps } from "./types";

/** Step 2: name, gender, contact details and password. */
export function AccountStep({ draft, update, errorFor }: StepProps) {
  const tr = useTranslator();
  const t = tr.t.onboarding.account;

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold">{t.title}</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t.fullNameAr} error={errorFor("fullNameAr")}>
          <TextInput dir="rtl" value={draft.fullNameAr} onChange={(e) => update({ fullNameAr: e.target.value })} />
        </Field>
        <Field label={t.fullNameEn} error={errorFor("fullNameEn")}>
          <TextInput dir="ltr" value={draft.fullNameEn} onChange={(e) => update({ fullNameEn: e.target.value })} autoComplete="name" />
        </Field>
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">{t.gender}</p>
        <ChoiceGroup
          value={draft.gender}
          options={(["female", "male"] as const).map((g) => ({ value: g, label: tr.t.genders[g] }))}
          onChange={(gender) => update({ gender })}
        />
        {errorFor("gender") && <p className="text-sm text-red-700">{errorFor("gender")}</p>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t.phone} hint={t.phoneHint} error={errorFor("phone")}>
          <TextInput type="tel" dir="ltr" value={draft.phone} onChange={(e) => update({ phone: e.target.value })} autoComplete="tel" />
        </Field>
        <Field label={t.email} error={errorFor("email")}>
          <TextInput type="email" dir="ltr" value={draft.email} onChange={(e) => update({ email: e.target.value })} autoComplete="email" />
        </Field>
      </div>
      <Field label={t.password} hint={t.passwordHint} error={errorFor("password")}>
        <TextInput
          type="password"
          dir="ltr"
          value={draft.password}
          onChange={(e) => update({ password: e.target.value })}
          autoComplete="new-password"
        />
      </Field>
    </div>
  );
}
