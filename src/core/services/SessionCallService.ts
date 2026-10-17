import { DomainError } from "../errors/DomainError";
import type { Booking } from "../models/Booking";
import { CallRecord, type CallParticipant } from "../models/CallRecord";
import type { Patient } from "../models/Patient";
import type { BookingRepository } from "../repositories/BookingRepository";
import type { CallRepository } from "../repositories/CallRepository";
import { IdGenerator } from "@/lib/utils/IdGenerator";

/** A past session together with the calls that were held for it. */
export interface SessionHistoryEntry {
  booking: Booking;
  calls: CallRecord[];
  totalMinutes: number;
}

/**
 * Starts and ends session calls and keeps the call history.
 * The real video connection (Daily, Zoom Video SDK or Vonage) will plug in here later;
 * this class only records when calls happen.
 */
export class SessionCallService {
  constructor(
    private readonly bookings: BookingRepository,
    private readonly calls: CallRepository,
  ) {}

  /** The booking, if it belongs to this patient. */
  getBookingFor(bookingId: string, patient: Patient): Booking | undefined {
    const booking = this.bookings.findById(bookingId);
    return booking?.patientId === patient.id ? booking : undefined;
  }

  /**
   * Opens a call for a booked session.
   * `allowOutsideWindow` is a preview shortcut so testers can try a call at any time.
   */
  startCall(bookingId: string, patient: Patient, allowOutsideWindow = false): CallRecord {
    const booking = this.getBookingFor(bookingId, patient);
    if (!booking || !booking.isActive()) throw new DomainError("callNotAllowed");
    if (!allowOutsideWindow && !booking.isJoinable()) throw new DomainError("callNotAllowed");

    // Re-use a call that is already open (e.g. the page was refreshed).
    const open = this.calls.findByBooking(bookingId).find((c) => c.isOngoing());
    if (open) return open;

    const call = CallRecord.start({
      id: IdGenerator.next("call"),
      bookingId,
      patientId: patient.id,
      therapistId: booking.therapistId,
      mode: booking.mode,
    });
    this.calls.save(call);
    return call;
  }

  /** Ends the call and marks the session as completed. */
  endCall(callId: string, by: CallParticipant): CallRecord {
    const call = this.calls.findById(callId);
    if (!call) throw new DomainError("callNotAllowed");
    call.end(by);
    this.calls.save(call);

    const booking = this.bookings.findById(call.bookingId);
    if (booking?.isActive()) {
      booking.complete();
      this.bookings.save(booking);
    }
    return call;
  }

  /** Past sessions (completed, missed, cancelled) with their calls, newest first. */
  historyForPatient(patientId: string, now = new Date()): SessionHistoryEntry[] {
    return this.bookings
      .findByPatient(patientId)
      .filter((b) => !b.isUpcoming(now))
      .sort((a, b) => b.slot.start.getTime() - a.slot.start.getTime())
      .map((booking) => {
        const calls = this.calls.findByBooking(booking.id);
        return { booking, calls, totalMinutes: calls.reduce((sum, c) => sum + c.durationMinutes(now), 0) };
      });
  }
}
