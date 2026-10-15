import type { Therapist } from "../models/Therapist";
import type { TherapistRepository } from "../repositories/TherapistRepository";
import type { Gender, Locale, PractitionerKind, Specialty } from "../types";

export interface TherapistFilters {
  query: string;
  specialty: Specialty | "any";
  gender: Gender | "any";
  language: Locale | "any";
  kind: PractitionerKind | "any";
  maxPriceEGP: number | null;
}

export const EMPTY_FILTERS: TherapistFilters = {
  query: "",
  specialty: "any",
  gender: "any",
  language: "any",
  kind: "any",
  maxPriceEGP: null,
};

export class TherapistSearchService {
  constructor(private readonly therapists: TherapistRepository) {}

  getById(id: string): Therapist | undefined {
    const therapist = this.therapists.findById(id);
    return therapist?.isVerified() ? therapist : undefined;
  }

  /** Verified therapists that pass every filter, best trusted first. */
  search(filters: TherapistFilters): Therapist[] {
    return this.therapists
      .findVerified()
      .filter((t) => t.matchesText(filters.query))
      .filter((t) => filters.specialty === "any" || t.hasSpecialty(filters.specialty))
      .filter((t) => filters.gender === "any" || t.gender === filters.gender)
      .filter((t) => filters.language === "any" || t.speaks(filters.language))
      .filter((t) => filters.kind === "any" || t.kind === filters.kind)
      .filter((t) => filters.maxPriceEGP === null || t.priceEGP <= filters.maxPriceEGP)
      .sort(TherapistSearchService.byTrustThenExperience);
  }

  /** Highest and lowest prices, used for the price filter. */
  priceRange(): { min: number; max: number } {
    const prices = this.therapists.findVerified().map((t) => t.priceEGP);
    return { min: Math.min(...prices), max: Math.max(...prices) };
  }

  private static byTrustThenExperience(a: Therapist, b: Therapist): number {
    const trustDiff = (b.trustScore.value ?? 0) - (a.trustScore.value ?? 0);
    return trustDiff !== 0 ? trustDiff : b.yearsExperience - a.yearsExperience;
  }
}
