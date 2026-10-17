"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { services } from "@/core/container";
import { useTranslator } from "@/i18n/LocaleProvider";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { DemoAccountsPanel } from "../demo/DemoAccountsPanel";
import { Field, TextInput } from "../ui/form";

export function SignInForm() {
  const tr = useTranslator();
  const t = tr.t.signIn;
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const result = await services.auth.signIn(email, password);
    setBusy(false);
    if (result.ok) router.push(result.role === "practitioner" ? "/practitioner" : "/bookings");
    else setError(true);
  };

  return (
    <div>
      <Card className="mx-auto max-w-md p-8">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <p className="mt-1 text-muted">{t.subtitle}</p>

        <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
          <Field label={t.email}>
            <TextInput type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </Field>
          <Field label={t.password}>
            <TextInput type="password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </Field>
          {error && <p className="text-sm text-red-700">{t.invalid}</p>}
          <Button type="submit" className="w-full" disabled={busy}>
            {t.submit}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          {t.noAccount}{" "}
          <Link href="/signup" className="font-semibold text-brand-700 hover:underline">
            {t.createAccount}
          </Link>
        </p>
      </Card>
      {/* Preview only: test accounts. Remove before launch. */}
      <DemoAccountsPanel
        onUse={(demoEmail, demoPassword) => {
          setEmail(demoEmail);
          setPassword(demoPassword);
          setError(false);
        }}
      />
    </div>
  );
}
