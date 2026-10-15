import { Therapist, type TherapistRecord } from "../models/Therapist";
import type { ReadOnlyRepository } from "./Repository";

/**
 * Therapists come from mock data for now. Read-only, because therapist
 * onboarding and verification by the team come in a later step.
 */
export class TherapistRepository implements ReadOnlyRepository<Therapist> {
  private readonly therapists: Map<string, Therapist>;

  constructor(records: TherapistRecord[]) {
    this.therapists = new Map(records.map((r) => [r.id, Therapist.fromRecord(r)]));
  }

  findAll(): Therapist[] {
    return [...this.therapists.values()];
  }

  findById(id: string): Therapist | undefined {
    return this.therapists.get(id);
  }

  /** Only verified profiles are ever shown to patients. */
  findVerified(): Therapist[] {
    return this.findAll().filter((t) => t.isVerified());
  }
}
