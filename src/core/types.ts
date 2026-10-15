/**
 * Shared value types used across the whole app.
 * Keeping them in one place means every class speaks the same vocabulary.
 */

export const LOCALES = ["ar", "en"] as const;
export type Locale = (typeof LOCALES)[number];

/** Text that exists in every supported language, e.g. a therapist's bio. */
export type LocalizedText = Record<Locale, string>;

export type Gender = "female" | "male";

/** Licensed therapists treat mental illness; coaches work on goals and wellbeing. */
export type PractitionerKind = "therapist" | "coach";

export const SPECIALTIES = [
  "anxiety",
  "depression",
  "relationships",
  "family",
  "trauma",
  "stress",
  "selfEsteem",
  "grief",
  "career",
  "parenting",
] as const;
export type Specialty = (typeof SPECIALTIES)[number];

/** Price tiers from the plan: senior, regular, and supervised junior therapists. */
export type PriceTier = "senior" | "regular" | "supervised";

/** Audio-only sessions are allowed for privacy (camera optional). */
export type SessionMode = "video" | "audio";
