/**
 * The public Trust Score from the product plan.
 *
 * It is built only from things patients report and the team verifies.
 * There is no AI "honesty" judgement in it.
 */

export interface TrustInputs {
  /** Patients who have shared progress check-ins with this therapist. */
  patientsWithData: number;
  /** 0-100: improvement in PHQ-9 / GAD-7 (or coaching goals), compared with patients of similar starting severity. */
  outcomeImprovement: number;
  /** 0-100: average Session Rating Scale (felt heard, agreed goals, approach fit). */
  alignment: number;
  /** Average star rating 1-5 from patients with 3+ completed, paid sessions. */
  reviewRating: number;
  reviewCount: number;
  /** 0-100: based on cancellations, no-shows and response time. */
  reliability: number;
}

export type TrustComponentKey = "outcomes" | "alignment" | "reviews" | "reliability";
export type TrustBand = "new" | "strong" | "good" | "average" | "developing";

export interface TrustComponent {
  key: TrustComponentKey;
  weight: number;
  value: number;
}

export class TrustScore {
  /** The score stays hidden ("New") until this many patients have check-in data. */
  static readonly MIN_PATIENTS = 10;

  static readonly WEIGHTS: Record<TrustComponentKey, number> = {
    outcomes: 0.4,
    alignment: 0.25,
    reviews: 0.2,
    reliability: 0.15,
  };

  /** Lowest score for each band, checked from the top down. */
  private static readonly BAND_THRESHOLDS: [Exclude<TrustBand, "new">, number][] = [
    ["strong", 80],
    ["good", 65],
    ["average", 50],
    ["developing", 0],
  ];

  constructor(private readonly inputs: TrustInputs) {}

  get isPublic(): boolean {
    return this.inputs.patientsWithData >= TrustScore.MIN_PATIENTS;
  }

  get reviewCount(): number {
    return this.inputs.reviewCount;
  }

  get reviewRating(): number {
    return this.inputs.reviewRating;
  }

  /** Each part of the score, on a 0-100 scale, with its weight. */
  breakdown(): TrustComponent[] {
    const values: Record<TrustComponentKey, number> = {
      outcomes: this.inputs.outcomeImprovement,
      alignment: this.inputs.alignment,
      reviews: this.reviewsAsPercent(),
      reliability: this.inputs.reliability,
    };
    return (Object.keys(TrustScore.WEIGHTS) as TrustComponentKey[]).map((key) => ({
      key,
      weight: TrustScore.WEIGHTS[key],
      value: Math.round(values[key]),
    }));
  }

  /** 0-100, or null while the therapist is still "New". */
  get value(): number | null {
    if (!this.isPublic) return null;
    const total = this.breakdown().reduce((sum, part) => sum + part.value * part.weight, 0);
    return Math.round(total);
  }

  /** Shown to patients instead of a precise number, so it is not over-read. */
  get band(): TrustBand {
    const value = this.value;
    if (value === null) return "new";
    return TrustScore.BAND_THRESHOLDS.find(([, min]) => value >= min)![0];
  }

  private reviewsAsPercent(): number {
    if (this.inputs.reviewCount === 0) return 0;
    return ((this.inputs.reviewRating - 1) / 4) * 100;
  }
}
