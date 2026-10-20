import { Therapist, type TherapistRecord } from "../models/Therapist";
import type { ReadOnlyRepository } from "./Repository";

/**
 * The sample therapists, plus approved providers loaded from the database (see replaceLoaded).
 */
export class TherapistRepository implements ReadOnlyRepository<Therapist> {
  private readonly therapists: Map<string, Therapist>;

  private loadedIds = new Set<string>();

  constructor(records: TherapistRecord[]) {
    this.therapists = new Map(records.map((r) => [r.id, Therapist.fromRecord(r)]));
  }

  /** Swaps in the latest approved providers, keeping the sample therapists. */
  replaceLoaded(records: TherapistRecord[]): void {
    for (const id of this.loadedIds) this.therapists.delete(id);
    this.loadedIds = new Set(records.map((r) => r.id));
    for (const r of records) this.therapists.set(r.id, Therapist.fromRecord(r));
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
