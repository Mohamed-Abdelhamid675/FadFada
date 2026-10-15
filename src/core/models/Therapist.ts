import type { Gender, Locale, LocalizedText, PractitionerKind, PriceTier, Specialty } from "../types";
import { TrustScore, type TrustInputs } from "./TrustScore";
import { User, type UserRole } from "./User";

export type CredentialType = "license" | "nationalId" | "training";

export interface Credential {
  type: CredentialType;
  title: LocalizedText;
  issuer: LocalizedText;
  /** Checked by the team by hand before the profile goes live. */
  verified: boolean;
}

/** A weekly working window, e.g. Sunday 17:00-21:00. weekday: 0 = Sunday ... 6 = Saturday. */
export interface WeeklyAvailability {
  weekday: number;
  startHour: number;
  endHour: number;
}

/** The plain shape used for mock data (and later the database). */
export interface TherapistRecord {
  id: string;
  email: string;
  name: LocalizedText;
  title: LocalizedText;
  bio: LocalizedText;
  kind: PractitionerKind;
  gender: Gender;
  languages: Locale[];
  specialties: Specialty[];
  yearsExperience: number;
  tier: PriceTier;
  priceEGP: number;
  sessionMinutes: number;
  faithSensitive: boolean;
  credentials: Credential[];
  availability: WeeklyAvailability[];
  trust: TrustInputs;
  joinedAt: string;
}

export class Therapist extends User {
  readonly name: LocalizedText;
  readonly title: LocalizedText;
  readonly bio: LocalizedText;
  readonly kind: PractitionerKind;
  readonly gender: Gender;
  readonly languages: readonly Locale[];
  readonly specialties: readonly Specialty[];
  readonly yearsExperience: number;
  readonly tier: PriceTier;
  readonly priceEGP: number;
  readonly sessionMinutes: number;
  readonly faithSensitive: boolean;
  readonly credentials: readonly Credential[];
  readonly availability: readonly WeeklyAvailability[];
  readonly trustScore: TrustScore;

  private constructor(record: TherapistRecord) {
    super(record.id, record.email, new Date(record.joinedAt));
    this.name = record.name;
    this.title = record.title;
    this.bio = record.bio;
    this.kind = record.kind;
    this.gender = record.gender;
    this.languages = record.languages;
    this.specialties = record.specialties;
    this.yearsExperience = record.yearsExperience;
    this.tier = record.tier;
    this.priceEGP = record.priceEGP;
    this.sessionMinutes = record.sessionMinutes;
    this.faithSensitive = record.faithSensitive;
    this.credentials = record.credentials;
    this.availability = record.availability;
    this.trustScore = new TrustScore(record.trust);
  }

  static fromRecord(record: TherapistRecord): Therapist {
    return new Therapist(record);
  }

  get role(): UserRole {
    return "therapist";
  }

  displayName(locale: Locale): string {
    return this.name[locale];
  }

  /**
   * The gate from the plan: no verified credentials, no public profile.
   * Therapists need a verified license; coaches need verified training. Everyone needs a verified ID.
   */
  isVerified(): boolean {
    const required: CredentialType[] = ["nationalId", this.kind === "therapist" ? "license" : "training"];
    return required.every((type) => this.credentials.some((c) => c.type === type && c.verified));
  }

  hasSpecialty(specialty: Specialty): boolean {
    return this.specialties.includes(specialty);
  }

  speaks(locale: Locale): boolean {
    return this.languages.includes(locale);
  }

  /** Simple text search over name, title and bio in both languages. */
  matchesText(query: string): boolean {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const haystack = [this.name, this.title, this.bio].flatMap((t) => [t.ar, t.en]).join(" ").toLowerCase();
    return haystack.includes(q);
  }
}
