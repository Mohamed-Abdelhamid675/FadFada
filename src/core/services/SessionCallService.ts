import { DomainError } from "../errors/DomainError";
import type { Booking } from "../models/Booking";
import { CallRecord } from "../models/CallRecord";
import type { SessionViewer } from "../models/SessionViewer";
import type { BookingStore, CallStore, PatientStore } from "../repositories/ports";
import { IdGenerator } from "@/lib/utils/IdGenerator";

/** A session as shown in a list: the booking plus the client's name (for practitioners). */
export interface SessionListItem {
  booking: Booking;
  /** The client's name as practitioners see it (their nickname in anonymous mode). */
  clientName: string;
}

/** A past session together with the calls that were held for it. */
export interface SessionHistoryEntry extends SessionListItem {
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
    private readonly bookings: BookingStore,
    private readonly calls: CallStore,
    private readonly patients: PatientStore,
  ) {}

  /** The booking, if it belongs to this viewer. */
  async getBooking(bookingId: string, viewer: SessionViewer): Promise<Booking | undefined> {
    const booking = await this.bookings.findById(bookingId);
    return booking && viewer.owns(booking) ? booking : undefined;
  }

  /** Sessions still to come (or happening now), soonest first. */
  async upcomingFor(viewer: SessionViewer, now = new Date()): Promise<SessionListItem[]> {
    const bookings = (await viewer.bookingsFrom(this.bookings))
      .filter((b) => b.isUpcoming(now))
      .sort((a, b) => a.slot.start.getTime() - b.slot.start.getTime());
    return this.withClientNames(bookings);
  }

  /** Past sessions (completed, missed, cancelled) with their calls, newest first. */
  async historyFor(viewer: SessionViewer, now = new Date()): Promise<SessionHistoryEntry[]> {
    const bookings = (await viewer.bookingsFrom(this.bookings))
      .filter((b) => !b.isUpcoming(now))
      .sort((a, b) => b.slot.start.getTime() - a.slot.start.getTime());
    const items = await this.withClientNames(bookings);
    return Promise.all(
      items.map(async (item) => {
        const calls = await this.calls.findByBooking(item.booking.id);
        return { ...item, calls, totalMinutes: calls.reduce((sum, c) => sum + c.durationMinutes(now), 0) };
      }),
    );
  }

  async clientNameFor(booking: Booking): Promise<string> {
    return (await this.patients.findById(booking.patientId))?.displayName() ?? "";
  }

  /**
   * Opens a call for a booked session, or re-joins the one already open.
   * `allowOutsideWindow` is a preview shortcut so testers can try a call at any time.
   */
  async startCall(bookingId: string, viewer: SessionViewer, allowOutsideWindow = false): Promise<CallRecord> {
    const booking = await this.getBooking(bookingId, viewer);
    if (!booking || !booking.isActive()) throw new DomainError("callNotAllowed");
    if (!allowOutsideWindow && !booking.isJoinable()) throw new DomainError("callNotAllowed");

    const open = (await this.calls.findByBooking(bookingId)).find((c) => c.isOngoing());
    if (open) return open;

    const call = CallRecord.start({
      id: IdGenerator.next("call"),
      bookingId,
      patientId: booking.patientId,
      therapistId: booking.therapistId,
      mode: booking.mode,
    });
    await this.calls.save(call);
    return call;
  }

  /** Ends the call and marks the session as completed. */
  async endCall(callId: string, viewer: SessionViewer): Promise<CallRecord> {
    const call = await this.calls.findById(callId);
    if (!call) throw new DomainError("callNotAllowed");
    call.end(viewer.role);
    await this.calls.save(call);

    const booking = await this.bookings.findById(call.bookingId);
    if (booking?.isActive()) {
      booking.complete();
      await this.bookings.save(booking);
    }
    return call;
  }

  /** Looks up each client's name once, however many sessions they have. */
  private async withClientNames(bookings: Booking[]): Promise<SessionListItem[]> {
    const names = new Map<string, string>();
    for (const id of new Set(bookings.map((b) => b.patientId))) {
      names.set(id, (await this.patients.findById(id))?.displayName() ?? "");
    }
    return bookings.map((booking) => ({ booking, clientName: names.get(booking.patientId) ?? "" }));
  }
}
