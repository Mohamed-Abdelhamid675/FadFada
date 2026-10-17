import type { FieldErrors, PractitionerDraft } from "@/core/services/PractitionerOnboardingService";

/** What every step of the practitioner sign-up form receives. */
export interface StepProps {
  draft: PractitionerDraft;
  /** Changes some fields of the draft. */
  update: (changes: Partial<PractitionerDraft>) => void;
  errors: FieldErrors;
  /** The translated error message for a field, or undefined if it has no error. */
  errorFor: (field: string) => string | undefined;
}
