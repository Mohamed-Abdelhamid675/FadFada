import type { SessionMode } from "../types";
import { TimeSlot } from "./TimeSlot";

/**
 * confirmed: booked and still to happen (or happening now)
 * completed: the session took place (a call was held)
 * missed:    the time passed without a call
 * cancelled: cancelled before it started
 */
export type BookingStatus = "confirmed" | "completed" | "missed" | "cancelled";

/** Payments (Paymob or Fawry) come later, so every booking is "pending" for now. */
export type PaymentStatus = "pending" | "paid" | "refunded";

export interface BookingRecord {
  id: string;
  patientId: string;
  therapistId: string;
  start: string;
  durationMinutes: number;
  mode: SessionMode;
  priceEGP: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export class Booking {
  /** Patients can cancel for free up to this many hours before the session. */
  static readonly FREE_CANCELLATION_HOURS = 24;
  /** The session room opens this many minutes before the start time. */
  static readonly JOIN_OPENS_MINUTES_BEFORE = 15;

  private constructor(private record: BookingRecord) {}

  static create(input: Omit<BookingRecord, "status" | "paymentStatus" | "createdAt">): Booking {
    return new Booking({
      ...input,
      status: "confirmed",
      paymentStatus: "pending",
      createdAt: new Date().toISOString(),
    });
  }

  static fromRecord(record: BookingRecord): Booking {
    return new Booking(record);
  }

  toRecord(): BookingRecord {
    return { ...this.record };
  }

  get id(): string {
    return this.record.id;
  }
  get patientId(): string {
    return this.record.patientId;
  }
  get therapistId(): string {
    return this.record.therapistId;
  }
  get mode(): SessionMode {
    return this.record.mode;
  }
  get priceEGP(): number {
    return this.record.priceEGP;
  }
  get status(): BookingStatus {
    return this.record.status;
  }
  get paymentStatus(): PaymentStatus {
    return this.record.paymentStatus;
  }

  get slot(): TimeSlot {
    return new TimeSlot(new Date(this.record.start), this.record.durationMinutes);
  }

  isActive(): boolean {
    return this.record.status === "confirmed";
  }

  /** Still to happen, or happening right now. */
  isUpcoming(now = new Date()): boolean {
    return this.isActive() && this.slot.end > now;
  }

  /** The session room is open: from a few minutes before the start until the end. */
  isJoinable(now = new Date()): boolean {
    const opensAt = this.slot.start.getTime() - Booking.JOIN_OPENS_MINUTES_BEFORE * 60_000;
    return this.isActive() && now.getTime() >= opensAt && now < this.slot.end;
  }

  /** The status to show: a confirmed session whose time has passed without a call counts as missed. */
  displayStatus(now = new Date()): BookingStatus {
    return this.isActive() && this.slot.end <= now ? "missed" : this.record.status;
  }

  /** Called when a call for this session ends. */
  complete(): void {
    this.record = { ...this.record, status: "completed" };
  }

  canCancel(now = new Date()): boolean {
    const hoursLeft = (this.slot.start.getTime() - now.getTime()) / 3_600_000;
    return this.isActive() && hoursLeft >= Booking.FREE_CANCELLATION_HOURS;
  }

  cancel(): void {
    this.record = { ...this.record, status: "cancelled" };
  }
}
