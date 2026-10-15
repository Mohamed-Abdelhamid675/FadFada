import type { SessionMode } from "../types";
import { TimeSlot } from "./TimeSlot";

export type BookingStatus = "confirmed" | "cancelled";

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

  isUpcoming(now = new Date()): boolean {
    return this.isActive() && this.slot.start > now;
  }

  canCancel(now = new Date()): boolean {
    const hoursLeft = (this.slot.start.getTime() - now.getTime()) / 3_600_000;
    return this.isActive() && hoursLeft >= Booking.FREE_CANCELLATION_HOURS;
  }

  cancel(): void {
    this.record = { ...this.record, status: "cancelled" };
  }
}
