import type { Booking } from "../models/Booking";
import type { CallRecord } from "../models/CallRecord";
import type { IntakeAnswers } from "../models/IntakeAnswers";
import type { Patient } from "../models/Patient";
import type { PractitionerAccount } from "../models/PractitionerAccount";
import type { PractitionerApplication } from "../models/PractitionerApplication";
import type { SessionNote } from "../models/SessionNote";
import type { TimeSlot } from "../models/TimeSlot";

/**
 * What the services need from storage. Each store has two versions:
 *  - local/     keeps data in this browser (preview, no setup needed)
 *  - supabase/  keeps data in the Supabase database (real use)
 * The services only see these interfaces, so they work the same with either.
 * Every method is async because a database answers over the network.
 */

export interface PatientStore {
  findById(id: string): Promise<Patient | undefined>;
  save(patient: Patient): Promise<void>;
}

export interface PractitionerStore {
  findById(id: string): Promise<PractitionerAccount | undefined>;
  save(account: PractitionerAccount): Promise<void>;
}

export interface IntakeStore {
  findByPatient(patientId: string): Promise<IntakeAnswers | undefined>;
  save(answers: IntakeAnswers): Promise<void>;
}

export interface ApplicationStore {
  findById(id: string): Promise<PractitionerApplication | undefined>;
  /** Newest first. Only the verification team can list everyone's applications. */
  findAllNewestFirst(): Promise<PractitionerApplication[]>;
  save(application: PractitionerApplication): Promise<void>;
}

export interface BookingStore {
  findById(id: string): Promise<Booking | undefined>;
  findByPatient(patientId: string): Promise<Booking[]>;
  findByTherapist(therapistId: string): Promise<Booking[]>;
  /**
   * Times already taken with a therapist, by anyone. Clients can't see other clients'
   * bookings, so this returns only the times, never who booked them.
   */
  takenSlots(therapistId: string): Promise<TimeSlot[]>;
  save(booking: Booking): Promise<void>;
}

export interface CallStore {
  findById(id: string): Promise<CallRecord | undefined>;
  /** Calls for one session, oldest first. */
  findByBooking(bookingId: string): Promise<CallRecord[]>;
  save(call: CallRecord): Promise<void>;
}

export interface SessionNoteStore {
  /** The note for one session, if one has been written. Clients can only read approved notes. */
  findByBooking(bookingId: string): Promise<SessionNote | undefined>;
  save(note: SessionNote): Promise<void>;
}
