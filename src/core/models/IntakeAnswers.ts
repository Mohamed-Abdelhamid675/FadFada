import type { Gender, Locale, PractitionerKind, SessionMode, Specialty } from "../types";

export interface SafetyAnswers {
  /** "In the past two weeks, have you had thoughts of hurting yourself or ending your life?" */
  selfHarmThoughts: boolean;
  /** "Do you feel unsafe right now?" */
  feelsUnsafe: boolean;
}

export interface IntakePreferences {
  kind: PractitionerKind | "unsure";
  therapistGender: Gender | "any";
  language: Locale | "any";
  /** null means no price limit. */
  maxPriceEGP: number | null;
  faithSensitive: boolean;
  sessionMode: SessionMode;
}

export interface IntakeRecord {
  patientId: string;
  safety: SafetyAnswers;
  concerns: Specialty[];
  goals: string;
  preferences: IntakePreferences;
  completedAt: string;
}

/** A patient's answers to the intake questionnaire. */
export class IntakeAnswers {
  /** Concerns that usually need a licensed therapist rather than a coach. */
  static readonly CLINICAL_CONCERNS: readonly Specialty[] = ["anxiety", "depression", "trauma", "grief"];

  private constructor(private readonly record: IntakeRecord) {}

  static create(input: Omit<IntakeRecord, "completedAt">): IntakeAnswers {
    return new IntakeAnswers({ ...input, completedAt: new Date().toISOString() });
  }

  static fromRecord(record: IntakeRecord): IntakeAnswers {
    return new IntakeAnswers(record);
  }

  toRecord(): IntakeRecord {
    return { ...this.record };
  }

  get patientId(): string {
    return this.record.patientId;
  }

  get concerns(): readonly Specialty[] {
    return this.record.concerns;
  }

  get preferences(): IntakePreferences {
    return this.record.preferences;
  }

  /** Safety comes first: any "yes" means we show crisis resources, not a booking page. */
  needsCrisisSupport(): boolean {
    return this.record.safety.selfHarmThoughts || this.record.safety.feelsUnsafe;
  }

  /** If true, the patient is routed to licensed therapists only. */
  suggestsClinicalNeed(): boolean {
    return this.record.concerns.some((c) => IntakeAnswers.CLINICAL_CONCERNS.includes(c));
  }
}
