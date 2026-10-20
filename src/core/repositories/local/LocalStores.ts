import { Booking, type BookingRecord } from "../../models/Booking";
import { CallRecord, type CallRecordData } from "../../models/CallRecord";
import { IntakeAnswers, type IntakeRecord } from "../../models/IntakeAnswers";
import { Patient, type PatientRecord } from "../../models/Patient";
import { PractitionerAccount, type PractitionerAccountRecord } from "../../models/PractitionerAccount";
import { PractitionerApplication, type ApplicationRecord } from "../../models/PractitionerApplication";
import { SessionNote, type SessionNoteRecord } from "../../models/SessionNote";
import type { TimeSlot } from "../../models/TimeSlot";
import type { ApplicationStore, BookingStore, CallStore, IntakeStore, PatientStore, PractitionerStore, SessionNoteStore } from "../ports";
import { LocalStorageRepository } from "./LocalStorageRepository";

/** Browser-storage versions of every store (preview mode). */

export class LocalPatientStore extends LocalStorageRepository<Patient, PatientRecord> implements PatientStore {
  constructor() {
    super("hc.patients");
  }
  protected toRecord(e: Patient) {
    return e.toRecord();
  }
  protected fromRecord(r: PatientRecord) {
    return Patient.fromRecord(r);
  }
  protected idOf(e: Patient) {
    return e.id;
  }
}

export class LocalPractitionerStore
  extends LocalStorageRepository<PractitionerAccount, PractitionerAccountRecord>
  implements PractitionerStore
{
  constructor() {
    super("hc.practitioners");
  }
  protected toRecord(e: PractitionerAccount) {
    return e.toRecord();
  }
  protected fromRecord(r: PractitionerAccountRecord) {
    return PractitionerAccount.fromRecord(r);
  }
  protected idOf(e: PractitionerAccount) {
    return e.id;
  }
}

export class LocalIntakeStore extends LocalStorageRepository<IntakeAnswers, IntakeRecord> implements IntakeStore {
  constructor() {
    super("hc.intakes");
  }
  findByPatient(patientId: string) {
    return this.findById(patientId);
  }
  protected toRecord(e: IntakeAnswers) {
    return e.toRecord();
  }
  protected fromRecord(r: IntakeRecord) {
    return IntakeAnswers.fromRecord(r);
  }
  protected idOf(e: IntakeAnswers) {
    return e.patientId;
  }
}

export class LocalApplicationStore
  extends LocalStorageRepository<PractitionerApplication, ApplicationRecord>
  implements ApplicationStore
{
  constructor() {
    super("hc.applications");
  }
  async findAllNewestFirst() {
    return this.all().sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
  }
  protected toRecord(e: PractitionerApplication) {
    return e.toRecord();
  }
  protected fromRecord(r: ApplicationRecord) {
    return PractitionerApplication.fromRecord(r);
  }
  protected idOf(e: PractitionerApplication) {
    return e.id;
  }
}

export class LocalBookingStore extends LocalStorageRepository<Booking, BookingRecord> implements BookingStore {
  constructor() {
    super("hc.bookings");
  }
  async findByPatient(patientId: string) {
    return this.all().filter((b) => b.patientId === patientId);
  }
  async findByTherapist(therapistId: string) {
    return this.all().filter((b) => b.therapistId === therapistId);
  }
  async takenSlots(therapistId: string): Promise<TimeSlot[]> {
    return this.all()
      .filter((b) => b.therapistId === therapistId && b.isActive())
      .map((b) => b.slot);
  }
  protected toRecord(e: Booking) {
    return e.toRecord();
  }
  protected fromRecord(r: BookingRecord) {
    return Booking.fromRecord(r);
  }
  protected idOf(e: Booking) {
    return e.id;
  }
}

export class LocalCallStore extends LocalStorageRepository<CallRecord, CallRecordData> implements CallStore {
  constructor() {
    super("hc.calls");
  }
  async findByBooking(bookingId: string) {
    return this.all()
      .filter((c) => c.bookingId === bookingId)
      .sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime());
  }
  protected toRecord(e: CallRecord) {
    return e.toRecord();
  }
  protected fromRecord(r: CallRecordData) {
    return CallRecord.fromRecord(r);
  }
  protected idOf(e: CallRecord) {
    return e.id;
  }
}

export class LocalSessionNoteStore extends LocalStorageRepository<SessionNote, SessionNoteRecord> implements SessionNoteStore {
  constructor() {
    super("hc.sessionNotes");
  }
  findByBooking(bookingId: string) {
    return this.findById(bookingId);
  }
  protected toRecord(e: SessionNote) {
    return e.toRecord();
  }
  protected fromRecord(r: SessionNoteRecord) {
    return SessionNote.fromRecord(r);
  }
  protected idOf(e: SessionNote) {
    return e.bookingId;
  }
}
