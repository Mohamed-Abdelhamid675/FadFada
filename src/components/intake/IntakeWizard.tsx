"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { services } from "@/core/container";
import type { IntakePreferences, SafetyAnswers } from "@/core/models/IntakeAnswers";
import { SPECIALTIES, type Specialty } from "@/core/types";
import { useCurrentPatient } from "@/hooks/useCurrentPatient";
import { useTranslator } from "@/i18n/LocaleProvider";
import { Button, ButtonLink } from "../ui/Button";
import { Card } from "../ui/Card";
import { Chip, ChoiceGroup, inputClass } from "../ui/form";

/** The questionnaire steps, in order. Safety always comes first. */
const STEPS = ["safety", "concerns", "goals", "preferences"] as const;
type Step = (typeof STEPS)[number];

/** Price limits offered in the form, in EGP. */
const PRICE_LIMITS = [400, 600, 800, 1200] as const;

const DEFAULT_PREFERENCES: IntakePreferences = {
  kind: "unsure",
  therapistGender: "any",
  language: "any",
  maxPriceEGP: null,
  faithSensitive: false,
  sessionMode: "video",
};

export function IntakeWizard() {
  const tr = useTranslator();
  const t = tr.t.intake;
  const router = useRouter();
  const { patient, ready } = useCurrentPatient();

  const [stepIndex, setStepIndex] = useState(0);
  const [safety, setSafety] = useState<Partial<SafetyAnswers>>({});
  const [concerns, setConcerns] = useState<Specialty[]>([]);
  const [goals, setGoals] = useState("");
  const [preferences, setPreferences] = useState<IntakePreferences>(DEFAULT_PREFERENCES);
  const [showError, setShowError] = useState(false);

  if (!ready) return null;
  if (!patient) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <p className="mb-4">{t.needAccount}</p>
        <ButtonLink href="/signup/patient">{tr.t.nav.getStarted}</ButtonLink>
      </Card>
    );
  }

  const step: Step = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

  const stepIsComplete = (): boolean => {
    if (step === "safety") return safety.selfHarmThoughts !== undefined && safety.feelsUnsafe !== undefined;
    if (step === "concerns") return concerns.length > 0;
    return true;
  };

  const submit = async () => {
    const outcome = await services.intake.submit({
      patientId: patient.id,
      safety: safety as SafetyAnswers,
      concerns,
      goals: goals.trim(),
      preferences,
    });
    router.push(outcome === "crisis" ? "/crisis" : "/therapists?matched=1");
  };

  const next = () => {
    if (!stepIsComplete()) return setShowError(true);
    setShowError(false);
    // Anyone who answers "yes" on the safety screen goes straight to crisis help.
    if (step === "safety" && (safety.selfHarmThoughts || safety.feelsUnsafe)) return submit();
    if (isLast) return submit();
    setStepIndex((i) => i + 1);
  };

  const toggleConcern = (c: Specialty) =>
    setConcerns((list) => (list.includes(c) ? list.filter((x) => x !== c) : [...list, c]));
  const setPref = <K extends keyof IntakePreferences>(key: K, value: IntakePreferences[K]) =>
    setPreferences((p) => ({ ...p, [key]: value }));

  const yesNo = (value: boolean | undefined, onChange: (v: boolean) => void) => (
    <ChoiceGroup
      value={value === undefined ? null : value ? "yes" : "no"}
      options={[
        { value: "yes", label: t.safety.yes },
        { value: "no", label: t.safety.no },
      ]}
      onChange={(v) => onChange(v === "yes")}
    />
  );

  return (
    <Card className="mx-auto max-w-2xl">
      <p className="text-sm text-muted">{tr.format(t.step, { current: stepIndex + 1, total: STEPS.length })}</p>
      <div className="mt-2 h-1.5 rounded-full bg-sand-100">
        <div className="h-1.5 rounded-full bg-brand-500 transition-all" style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }} />
      </div>
      <h1 className="mt-6 text-xl font-bold">{t.title}</h1>

      <div className="mt-6 space-y-6">
        {step === "safety" && (
          <>
            <div>
              <h2 className="text-lg font-semibold">{t.safety.title}</h2>
              <p className="text-sm text-muted">{t.safety.intro}</p>
            </div>
            <Question label={t.safety.selfHarm}>{yesNo(safety.selfHarmThoughts, (v) => setSafety((s) => ({ ...s, selfHarmThoughts: v })))}</Question>
            <Question label={t.safety.feelsUnsafe}>{yesNo(safety.feelsUnsafe, (v) => setSafety((s) => ({ ...s, feelsUnsafe: v })))}</Question>
          </>
        )}

        {step === "concerns" && (
          <Question label={t.concerns.title} hint={t.concerns.hint}>
            <div className="flex flex-wrap gap-2">
              {SPECIALTIES.map((c) => (
                <Chip key={c} selected={concerns.includes(c)} onClick={() => toggleConcern(c)}>
                  {tr.t.specialties[c]}
                </Chip>
              ))}
            </div>
          </Question>
        )}

        {step === "goals" && (
          <Question label={t.goals.title}>
            <textarea className={`${inputClass} min-h-32`} placeholder={t.goals.placeholder} value={goals} onChange={(e) => setGoals(e.target.value)} />
          </Question>
        )}

        {step === "preferences" && (
          <>
            <h2 className="text-lg font-semibold">{t.preferences.title}</h2>
            <Question label={t.preferences.kind}>
              <ChoiceGroup
                value={preferences.kind}
                options={(["therapist", "coach", "unsure"] as const).map((v) => ({ value: v, label: t.preferences.kindOptions[v] }))}
                onChange={(v) => setPref("kind", v)}
              />
            </Question>
            <Question label={t.preferences.gender}>
              <ChoiceGroup
                value={preferences.therapistGender}
                options={(["any", "female", "male"] as const).map((v) => ({ value: v, label: t.preferences.genderOptions[v] }))}
                onChange={(v) => setPref("therapistGender", v)}
              />
            </Question>
            <Question label={t.preferences.language}>
              <ChoiceGroup
                value={preferences.language}
                options={(["any", "ar", "en"] as const).map((v) => ({ value: v, label: t.preferences.languageOptions[v] }))}
                onChange={(v) => setPref("language", v)}
              />
            </Question>
            <Question label={t.preferences.maxPrice}>
              <ChoiceGroup
                value={String(preferences.maxPriceEGP ?? "none")}
                options={[
                  { value: "none", label: t.preferences.noLimit },
                  ...PRICE_LIMITS.map((p) => ({ value: String(p), label: tr.price(p) })),
                ]}
                onChange={(v) => setPref("maxPriceEGP", v === "none" ? null : Number(v))}
              />
            </Question>
            <Question label={t.preferences.mode}>
              <ChoiceGroup
                value={preferences.sessionMode}
                options={(["video", "audio"] as const).map((v) => ({ value: v, label: t.preferences.modeOptions[v] }))}
                onChange={(v) => setPref("sessionMode", v)}
              />
            </Question>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                className="size-4 accent-brand-600"
                checked={preferences.faithSensitive}
                onChange={(e) => setPref("faithSensitive", e.target.checked)}
              />
              <span className="text-sm">{t.preferences.faith}</span>
            </label>
          </>
        )}
      </div>

      {showError && <p className="mt-4 text-sm text-red-700">{t.pickAtLeastOne}</p>}

      <div className="mt-8 flex justify-between gap-3">
        <Button variant="ghost" onClick={() => setStepIndex((i) => i - 1)} disabled={stepIndex === 0} className="disabled:invisible">
          {t.back}
        </Button>
        <Button onClick={next}>{isLast ? t.finish : t.next}</Button>
      </div>
    </Card>
  );
}

function Question({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <div>
        <p className="font-medium text-ink">{label}</p>
        {hint && <p className="text-sm text-muted">{hint}</p>}
      </div>
      {children}
    </div>
  );
}
