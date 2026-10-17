import type { SessionMode } from "../types";

export type CallParticipant = "patient" | "practitioner" | "system";

/** The plain shape saved to storage. */
export interface CallRecordData {
  id: string;
  bookingId: string;
  patientId: string;
  therapistId: string;
  mode: SessionMode;
  startedAt: string;
  /** null while the call is still going. */
  endedAt: string | null;
  endedBy: CallParticipant | null;
}

/**
 * One call held for a booked session: when it started, when it ended, and who ended it.
 * A session can have more than one call (for example if someone reconnects).
 * Only times are stored here, never audio or video.
 */
export class CallRecord {
  private constructor(private data: CallRecordData) {}

  static start(input: Omit<CallRecordData, "startedAt" | "endedAt" | "endedBy">, at = new Date()): CallRecord {
    return new CallRecord({ ...input, startedAt: at.toISOString(), endedAt: null, endedBy: null });
  }

  static fromRecord(data: CallRecordData): CallRecord {
    return new CallRecord(data);
  }

  toRecord(): CallRecordData {
    return { ...this.data };
  }

  get id(): string {
    return this.data.id;
  }
  get bookingId(): string {
    return this.data.bookingId;
  }
  get patientId(): string {
    return this.data.patientId;
  }
  get mode(): SessionMode {
    return this.data.mode;
  }
  get startedAt(): Date {
    return new Date(this.data.startedAt);
  }
  get endedAt(): Date | null {
    return this.data.endedAt ? new Date(this.data.endedAt) : null;
  }
  get endedBy(): CallParticipant | null {
    return this.data.endedBy;
  }

  isOngoing(): boolean {
    return this.data.endedAt === null;
  }

  /** Length of the call in whole minutes (counting up to now if it is still going). */
  durationMinutes(now = new Date()): number {
    const end = this.endedAt ?? now;
    return Math.max(0, Math.round((end.getTime() - this.startedAt.getTime()) / 60_000));
  }

  end(by: CallParticipant, at = new Date()): void {
    if (!this.isOngoing()) return;
    this.data = { ...this.data, endedAt: at.toISOString(), endedBy: by };
  }
}
