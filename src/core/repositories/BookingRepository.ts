import { Booking, type BookingRecord } from "../models/Booking";
import { LocalStorageRepository } from "./LocalStorageRepository";

export class BookingRepository extends LocalStorageRepository<Booking, BookingRecord> {
  constructor() {
    super("hc.bookings");
  }

  findByPatient(patientId: string): Booking[] {
    return this.findAll().filter((b) => b.patientId === patientId);
  }

  findByTherapist(therapistId: string): Booking[] {
    return this.findAll().filter((b) => b.therapistId === therapistId);
  }

  findActiveByTherapist(therapistId: string): Booking[] {
    return this.findAll().filter((b) => b.therapistId === therapistId && b.isActive());
  }

  protected toRecord(entity: Booking): BookingRecord {
    return entity.toRecord();
  }
  protected fromRecord(record: BookingRecord): Booking {
    return Booking.fromRecord(record);
  }
  protected idOf(entity: Booking): string {
    return entity.id;
  }
}
