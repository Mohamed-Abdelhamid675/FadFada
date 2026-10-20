"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { services } from "@/core/container";
import type { SignUpErrors, SignUpInput } from "@/core/services/AuthService";
import { useTranslator } from "@/i18n/LocaleProvider";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Field, TextInput } from "../ui/form";

const EMPTY: SignUpInput = { fullName: "", nickname: "", anonymousMode: false, email: "", password: "" };

export function SignUpForm() {
  const tr = useTranslator();
  const t = tr.t.signUp;
  const router = useRouter();
  const [form, setForm] = useState<SignUpInput>(EMPTY);
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const update = <K extends keyof SignUpInput>(key: K, value: SignUpInput[K]) => setForm((f) => ({ ...f, [key]: value }));
  const errorFor = (key: keyof SignUpInput) => (errors[key] ? t.errors[errors[key]!] : undefined);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const result = await services.auth.signUp(form);
    if (result.ok) router.push("/intake");
    else {
      setErrors(result.errors);
      setSubmitting(false);
    }
  };

  return (
    <Card className="mx-auto max-w-lg p-8">
      <h1 className="text-2xl font-bold">{t.title}</h1>
      <p className="mt-1 text-muted">{t.subtitle}</p>

      <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
        <label className="flex items-start gap-3 rounded-xl bg-brand-50 p-3">
          <input
            type="checkbox"
            className="mt-1 size-4 accent-brand-600"
            checked={form.anonymousMode}
            onChange={(e) => update("anonymousMode", e.target.checked)}
          />
          <span>
            <span className="block text-sm font-medium">{t.anonymous}</span>
            <span className="block text-xs text-muted">{t.anonymousHint}</span>
          </span>
        </label>

        {form.anonymousMode ? (
          <Field label={t.nickname} error={errorFor("nickname")}>
            <TextInput value={form.nickname} onChange={(e) => update("nickname", e.target.value)} autoComplete="nickname" />
          </Field>
        ) : (
          <Field label={t.fullName} error={errorFor("fullName")}>
            <TextInput value={form.fullName} onChange={(e) => update("fullName", e.target.value)} autoComplete="name" />
          </Field>
        )}

        <Field label={t.email} error={errorFor("email")}>
          <TextInput type="email" dir="ltr" value={form.email} onChange={(e) => update("email", e.target.value)} autoComplete="email" />
        </Field>

        <Field label={t.password} hint={t.passwordHint} error={errorFor("password")}>
          <TextInput
            type="password"
            dir="ltr"
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            autoComplete="new-password"
          />
        </Field>

        <Button type="submit" className="w-full" disabled={submitting}>
          {t.submit}
        </Button>
        <p className="text-center text-xs text-muted">{t.demoNote}</p>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {t.haveAccount}{" "}
        <Link href="/signin" className="font-semibold text-brand-700 hover:underline">
          {tr.t.nav.signIn}
        </Link>
      </p>
    </Card>
  );
}
