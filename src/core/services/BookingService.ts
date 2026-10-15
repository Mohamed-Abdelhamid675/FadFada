import { DomainError } from "../errors/DomainError";
import { Booking } from "../models/Booking";
import type { Patient } from "../models/Patient";
import type { Therapist } from "../models/Therapist";
import { TimeSlot } from "../models/TimeSlot";
import type { BookingRepository } from "../repositories/BookingRepository";
import type { SessionMode } from "../types";
import { DateUtils } from "@/lib/utils/DateUtils";
import { IdGenerator } from "@/lib/utils/IdGenerator";
import type { TherapistSearchService } from "./TherapistSearchService";

export interface BookInput {
  patient: Patient | null;
  therapistId: string;
  slotKey: string;
  mode: SessionMode;
}

export class BookingService {
  /** How far ahead patients can book. */
  static readonly BOOKING_WINDOW_DAYS = 14;
  /** Earliest booking is this many hours from now, so the therapist can read the intake. */
  static readonly MIN_NOTICE_HOURS = 12;

  constructor(
    private readonly bookings: BookingRepository,
    private readonly therapists: TherapistSearchService,
  ) {}

  /** Free slots for the next two weeks, based on the therapist's weekly hours. */
  getAvailableSlots(therapist: Therapist, now = new Date()): TimeSlot[] {
    const earliest = new Date(now.getTime() + BookingService.MIN_NOTICE_HOURS * 3_600_000);
    const taken = this.bookings.findActiveByTherapist(therapist.id).map((b) => b.slot);
    const slots: TimeSlot[] = [];

    for (let offset = 0; offset <= BookingService.BOOKING_WINDOW_DAYS; offset++) {
      const day = DateUtils.addDays(DateUtils.startOfDay(now), offset);
      for (const window of therapist.availability.filter((a) => a.weekday === day.getDay())) {
        for (let hour = window.startHour; hour < window.endHour; hour++) {
          const slot = new TimeSlot(DateUtils.atHour(day, hour), therapist.sessionMinutes);
          if (slot.start >= earliest && !taken.some((t) => t.overlaps(slot))) slots.push(slot);
        }
      }
    }
    return slots;
  }

  book(input: BookInput): Booking {
    if (!input.patient) throw new DomainError("notSignedIn");
    const therapist = this.therapists.getById(input.therapistId);
    if (!therapist) throw new DomainError("therapistNotFound");

    const slot = this.getAvailableSlots(therapist).find((s) => s.key === input.slotKey);
    if (!slot) throw new DomainError("slotTaken");

    const booking = Booking.create({
      id: IdGenerator.next("bkg"),
      patientId: input.patient.id,
      therapistId: therapist.id,
      start: slot.start.toISOString(),
      durationMinutes: slot.durationMinutes,
      mode: input.mode,
      priceEGP: therapist.priceEGP,
    });
    this.bookings.save(booking);
    return booking;
  }

  /** A patient's bookings, soonest first. */
  listForPatient(patientId: string): Booking[] {
    return this.bookings
      .findByPatient(patientId)
      .sort((a, b) => a.slot.start.getTime() - b.slot.start.getTime());
  }

  cancel(bookingId: string, patientId: string): void {
    const booking = this.bookings.findById(bookingId);
    if (!booking || booking.patientId !== patientId || !booking.canCancel()) {
      throw new DomainError("cannotCancel");
    }
    booking.cancel();
    this.bookings.save(booking);
  }
}
