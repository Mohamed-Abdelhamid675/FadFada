"use client";

import { PRACTITIONER_TYPES } from "@/core/policies/PractitionerPolicy";
import { useTranslator } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils/cn";
import { CheckIcon } from "../../ui/icons";
import type { StepProps } from "./types";

/** Step 1: psychiatrist, psychotherapist or coach. This decides which licences are required. */
export function TypeStep({ draft, update, errorFor }: StepProps) {
  const t = useTranslator().t.onboarding.type;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">{t.title}</h2>
      <div className="grid gap-3">
        {PRACTITIONER_TYPES.map((type) => {
          const selected = draft.type === type;
          return (
            <button
              key={type}
              type="button"
              onClick={() => update({ type, credentials: {}, documents: {} })}
              aria-pressed={selected}
              className={cn(
                "flex items-start gap-4 rounded-2xl p-5 text-start ring-1 transition",
                selected ? "bg-brand-50 ring-2 ring-brand-600" : "bg-white ring-black/10 hover:ring-brand-300",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full ring-1",
                  selected ? "bg-brand-700 text-white ring-brand-700" : "ring-black/20",
                )}
              >
                {selected && <CheckIcon className="size-3.5" />}
              </span>
              <span>
                <span className="block font-semibold">{t.options[type].title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-muted">{t.options[type].desc}</span>
              </span>
            </button>
          );
        })}
      </div>
      {errorFor("type") && <p className="text-sm text-red-700">{errorFor("type")}</p>}
    </div>
  );
}
