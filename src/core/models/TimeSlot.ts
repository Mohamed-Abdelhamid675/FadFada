/** One bookable time with a therapist. */
export class TimeSlot {
  constructor(
    public readonly start: Date,
    public readonly durationMinutes: number,
  ) {}

  get end(): Date {
    return new Date(this.start.getTime() + this.durationMinutes * 60_000);
  }

  /** A stable id for this slot, used in links and to compare slots. */
  get key(): string {
    return this.start.toISOString();
  }

  overlaps(other: TimeSlot): boolean {
    return this.start < other.end && other.start < this.end;
  }
}
