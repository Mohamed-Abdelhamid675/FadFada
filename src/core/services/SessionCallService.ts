import { DomainError } from "../errors/DomainError";
import type { Booking } from "../models/Booking";
import { CallRecord } from "../models/CallRecord";
import type { SessionViewer } from "../models/SessionViewer";
import type { BookingRepository } from "../repositories/BookingRepository";
import type { CallRepository } from "../repositories/CallRepository";
import type { PatientRepository } from "../repositories/PatientRepository";
import { IdGenerator } from "@/lib/utils/IdGenerator";

/** A past session together with the calls that were held for it. */
export interface SessionHistoryEntry {
  booking: Booking;
  calls: CallRecord[];
  totalMinutes: number;
}

/**
 * Appointments, session calls and call history, for both clients and practitioners.
 * The real video connection (Daily, Zoom Video SDK or Vonage) will plug in here later;
 * this class only records when calls happen.
 */
export class SessionCallService {
  constructor(
    private readonly bookings: BookingRepository,
    private readonly calls: CallRepository,
    private readonly patients: PatientRepository,
  ) {}

  /** The booking, if it belongs to this viewer. */
  getBooking(bookingId: string, viewer: SessionViewer): Booking | undefined {
    const booking = this.bookings.findById(bookingId);
    return booking && viewer.owns(booking) ? booking : undefined;
  }

  /** Sessions still to come (or happening now), soonest first. */
  upcomingFor(viewer: SessionViewer, now = new Date()): Booking[] {
    return viewer
      .bookingsFrom(this.bookings)
      .filter((b) => b.isUpcoming(now))
      .sort((a, b) => a.slot.start.getTime() - b.slot.start.getTime());
  }

  /** Past sessions (completed, missed, cancelled) with their calls, newest first. */
  historyFor(viewer: SessionViewer, now = new Date()): SessionHistoryEntry[] {
    return viewer
      .bookingsFrom(this.bookings)
      .filter((b) => !b.isUpcoming(now))
      .sort((a, b) => b.slot.start.getTime() - a.slot.start.getTime())
      .map((booking) => {
        const calls = this.calls.findByBooking(booking.id);
        return { booking, calls, totalMinutes: calls.reduce((sum, c) => sum + c.durationMinutes(now), 0) };
      });
  }

  /** The client's name as the practitioner should see it (their nickname if they chose anonymous mode). */
  clientNameFor(booking: Booking): string {
    return this.patients.findById(booking.patientId)?.displayName() ?? "";
  }

  /**
   * Opens a call for a booked session, or re-joins the one already open.
   * `allowOutsideWindow` is a preview shortcut so testers can try a call at any time.
   */
  startCall(bookingId: string, viewer: SessionViewer, allowOutsideWindow = false): CallRecord {
    const booking = this.getBooking(bookingId, viewer);
    if (!booking || !booking.isActive()) throw new DomainError("callNotAllowed");
    if (!allowOutsideWindow && !booking.isJoinable()) throw new DomainError("callNotAllowed");

    const open = this.calls.findByBooking(bookingId).find((c) => c.isOngoing());
    if (open) return open;

    const call = CallRecord.start({
      id: IdGenerator.next("call"),
      bookingId,
      patientId: booking.patientId,
      therapistId: booking.therapistId,
      mode: booking.mode,
    });
    this.calls.save(call);
    return call;
  }

  /** Ends the call and marks the session as completed. */
  endCall(callId: string, viewer: SessionViewer): CallRecord {
    const call = this.calls.findById(callId);
    if (!call) throw new DomainError("callNotAllowed");
    call.end(viewer.role);
    this.calls.save(call);

    const booking = this.bookings.findById(call.bookingId);
    if (booking?.isActive()) {
      booking.complete();
      this.bookings.save(booking);
    }
    return call;
  }
}
