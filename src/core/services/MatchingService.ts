import type { IntakeAnswers } from "../models/IntakeAnswers";
import type { Therapist } from "../models/Therapist";

export type MatchReason = "specialty" | "gender" | "language" | "price" | "faith" | "kind";

export interface TherapistMatch {
  therapist: Therapist;
  score: number;
  reasons: MatchReason[];
}

/**
 * Simple rule-based matching from the plan (smarter, outcome-based matching comes later).
 *
 * Hard rules remove a therapist completely; soft rules only change the order.
 */
export class MatchingService {
  private static readonly POINTS = {
    perSharedConcern: 20,
    withinBudget: 15,
    overBudgetPenalty: -25,
    faithSensitive: 10,
    preferredKind: 10,
    trustBonusMax: 10,
  };

  rank(therapists: Therapist[], intake: IntakeAnswers): TherapistMatch[] {
    return therapists
      .filter((t) => this.passesHardRules(t, intake))
      .map((t) => this.score(t, intake))
      .sort((a, b) => b.score - a.score);
  }

  private passesHardRules(t: Therapist, intake: IntakeAnswers): boolean {
    const prefs = intake.preferences;
    // Clinical needs (e.g. depression, anxiety) go to licensed therapists, never to coaches.
    if (intake.suggestsClinicalNeed() && t.kind === "coach") return false;
    if (prefs.therapistGender !== "any" && t.gender !== prefs.therapistGender) return false;
    if (prefs.language !== "any" && !t.speaks(prefs.language)) return false;
    return true;
  }

  private score(t: Therapist, intake: IntakeAnswers): TherapistMatch {
    const P = MatchingService.POINTS;
    const prefs = intake.preferences;
    const reasons: MatchReason[] = [];
    let score = 0;

    const shared = intake.concerns.filter((c) => t.hasSpecialty(c)).length;
    if (shared > 0) {
      score += shared * P.perSharedConcern;
      reasons.push("specialty");
    }

    if (prefs.maxPriceEGP !== null) {
      if (t.priceEGP <= prefs.maxPriceEGP) {
        score += P.withinBudget;
        reasons.push("price");
      } else {
        score += P.overBudgetPenalty;
      }
    }

    if (prefs.faithSensitive && t.faithSensitive) {
      score += P.faithSensitive;
      reasons.push("faith");
    }

    if (prefs.kind !== "unsure" && prefs.kind === t.kind) {
      score += P.preferredKind;
      reasons.push("kind");
    }

    if (prefs.therapistGender !== "any") reasons.push("gender");
    if (prefs.language !== "any") reasons.push("language");

    score += ((t.trustScore.value ?? 50) / 100) * P.trustBonusMax;

    return { therapist: t, score, reasons };
  }
}
