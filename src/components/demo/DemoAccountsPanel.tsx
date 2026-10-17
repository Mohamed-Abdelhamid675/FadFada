"use client";

import { useState } from "react";
import { services } from "@/core/container";
import { DEMO_PASSWORD, DEMO_PATIENT, DEMO_PRACTITIONERS } from "@/data/demoAccounts";
import { useTranslator } from "@/i18n/LocaleProvider";
import { useConfirm } from "../ui/ConfirmDialog";

type DemoLabel = "patient" | "live" | "pending" | "progress" | "info" | "approved";

/** Which description each test account gets, by account id. */
const LABELS: Record<string, DemoLabel> = {
  [DEMO_PATIENT.id]: "patient",
  prc_demo_live: "live",
  prc_demo_pending: "pending",
  prc_demo_progress: "progress",
  prc_demo_info: "info",
  prc_demo_approved: "approved",
};

/** Preview only: lists the test accounts on the sign-in page, with a button to fill in each one. */
export function DemoAccountsPanel({ onUse }: { onUse: (email: string, password: string) => void }) {
  const tr = useTranslator();
  const t = tr.t.demo;
  const [resetDone, setResetDone] = useState(false);
  const confirm = useConfirm();
  const accounts = [DEMO_PATIENT, ...DEMO_PRACTITIONERS].map((a) => ({ id: a.id, email: a.email }));

  const reset = async () => {
    const ok = await confirm({ title: t.resetTitle, message: t.resetConfirm, confirmLabel: t.resetYes, cancelLabel: t.keep, tone: "danger" });
    if (!ok) return;
    await services.demo?.reset();
    setResetDone(true);
  };

  // Test accounts exist only in preview mode, not with the real database.
  if (!services.demo) return null;

  return (
    <div className="mx-auto mt-6 max-w-md rounded-3xl border border-dashed border-brand-300 bg-brand-50/60 p-6">
      <h2 className="font-semibold">{t.title}</h2>
      <p className="mt-1 text-sm text-muted">
        {t.intro}{" "}
        <code dir="ltr" className="rounded bg-white px-1.5 py-0.5 font-mono text-ink">
          {DEMO_PASSWORD}
        </code>
      </p>
      <ul className="mt-4 space-y-2">
        {accounts.map((a) => (
          <li key={a.id} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-black/5">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{t.accounts[LABELS[a.id]]}</p>
              <p className="truncate text-xs text-muted" dir="ltr" style={{ textAlign: "start" }}>
                {a.email}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onUse(a.email, DEMO_PASSWORD)}
              className="rounded-full px-3 py-1.5 text-sm font-semibold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50"
            >
              {t.use}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={reset} className="mt-4 text-sm font-medium text-red-700 hover:underline">
        {t.reset}
      </button>
      {resetDone && <p className="mt-2 text-sm text-brand-700">{t.resetDone}</p>}
    </div>
  );
}
