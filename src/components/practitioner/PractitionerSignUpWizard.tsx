"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { services } from "@/core/container";
import {
  EMPTY_DRAFT,
  ONBOARDING_STEPS,
  PractitionerOnboardingService,
  type FieldErrors,
  type OnboardingStep,
  type PractitionerDraft,
} from "@/core/services/PractitionerOnboardingService";
import { useTranslator } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils/cn";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { CheckIcon } from "../ui/icons";
import { PageHeader } from "../ui/PageHeader";
import { AccountStep } from "./steps/AccountStep";
import { CredentialsStep } from "./steps/CredentialsStep";
import { DocumentsStep } from "./steps/DocumentsStep";
import { ProfileStep } from "./steps/ProfileStep";
import { ReviewStep } from "./steps/ReviewStep";
import { TypeStep } from "./steps/TypeStep";
import type { StepProps } from "./steps/types";

/** The step-by-step application for psychiatrists, psychotherapists and coaches. */
export function PractitionerSignUpWizard() {
  const tr = useTranslator();
  const t = tr.t.onboarding;
  const router = useRouter();
  const [draft, setDraft] = useState<PractitionerDraft>(EMPTY_DRAFT);
  const [stepIndex, setStepIndex] = useState(0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const step = ONBOARDING_STEPS[stepIndex];
  const isLast = stepIndex === ONBOARDING_STEPS.length - 1;

  const update = (changes: Partial<PractitionerDraft>) => setDraft((d) => ({ ...d, ...changes }));
  const errorFor = (field: string) => {
    const code = errors[field];
    if (!code) return undefined;
    return tr.format(t.errors[code], { n: PractitionerOnboardingService.MIN_BIO_LENGTH });
  };
  const goTo = (target: OnboardingStep) => {
    setErrors({});
    setStepIndex(ONBOARDING_STEPS.indexOf(target));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = async () => {
    const stepErrors = await services.onboarding.validateStep(step, draft);
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length > 0) return;

    if (!isLast) return goTo(ONBOARDING_STEPS[stepIndex + 1]);

    setSubmitting(true);
    const result = await services.onboarding.submit(draft);
    setSubmitting(false);
    if (result.ok) router.push("/practitioner");
    else {
      goTo(result.step);
      setErrors(result.errors);
    }
  };

  const props: StepProps = { draft, update, errors, errorFor };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={t.title} intro={t.subtitle} />

      {/* Progress through the steps */}
      <ol className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {ONBOARDING_STEPS.map((s, i) => (
          <li key={s} className="min-w-0 flex-1">
            <div className={cn("h-1.5 rounded-full", i <= stepIndex ? "bg-brand-600" : "bg-black/10")} />
            <p className={cn("mt-2 flex items-center gap-1 truncate text-xs", i === stepIndex ? "font-semibold text-ink" : "text-muted")}>
              {i < stepIndex && <CheckIcon className="size-3 text-brand-600" />}
              {t.steps[s]}
            </p>
          </li>
        ))}
      </ol>

      <Card className="sm:p-9">
        <p className="mb-5 text-sm text-muted">{tr.format(t.stepOf, { current: stepIndex + 1, total: ONBOARDING_STEPS.length })}</p>

        {step === "type" && <TypeStep {...props} />}
        {step === "account" && <AccountStep {...props} />}
        {step === "profile" && <ProfileStep {...props} />}
        {step === "credentials" && <CredentialsStep {...props} />}
        {step === "documents" && <DocumentsStep {...props} />}
        {step === "review" && <ReviewStep {...props} goTo={goTo} />}

        <div className="mt-9 flex items-center justify-between gap-3 border-t border-black/5 pt-6">
          <Button
            variant="ghost"
            onClick={() => goTo(ONBOARDING_STEPS[stepIndex - 1])}
            disabled={stepIndex === 0}
            className="disabled:invisible"
          >
            {t.back}
          </Button>
          <Button onClick={next} disabled={submitting}>
            {submitting ? t.submitting : isLast ? t.submit : t.next}
          </Button>
        </div>
      </Card>
    </div>
  );
}
