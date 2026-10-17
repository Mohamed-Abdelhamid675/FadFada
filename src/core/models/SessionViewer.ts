import type { BookingStore } from "../repositories/ports";
import type { CallParticipant } from "./CallRecord";
import type { Booking } from "./Booking";
import type { Patient } from "./Patient";
import type { PractitionerAccount } from "./PractitionerAccount";

/**
 * Someone looking at appointments: a client or a practitioner.
 * Each kind knows which bookings are theirs, so the same appointments and
 * call-history code works for both sides.
 */
export abstract class SessionViewer {
  abstract readonly role: Exclude<CallParticipant, "system">;
  abstract readonly id: string;
  /** Where this person's "My appointments" page is. */
  abstract readonly appointmentsPath: string;

  abstract owns(booking: Booking): boolean;
  abstract bookingsFrom(store: BookingStore): Promise<Booking[]>;

  get historyPath(): string {
    return `${this.appointmentsPath}/history`;
  }

  static forPatient(patient: Patient): SessionViewer {
    return new PatientViewer(patient);
  }

  static forPractitioner(account: PractitionerAccount): SessionViewer {
    return new PractitionerViewer(account);
  }
}

class PatientViewer extends SessionViewer {
  readonly role = "patient" as const;
  readonly appointmentsPath = "/bookings";

  constructor(private readonly patient: Patient) {
    super();
  }

  get id(): string {
    return this.patient.id;
  }

  owns(booking: Booking): boolean {
    return booking.patientId === this.patient.id;
  }

  bookingsFrom(store: BookingStore): Promise<Booking[]> {
    return store.findByPatient(this.patient.id);
  }
}

class PractitionerViewer extends SessionViewer {
  readonly role = "practitioner" as const;
  readonly appointmentsPath = "/practitioner/appointments";

  constructor(private readonly account: PractitionerAccount) {
    super();
  }

  get id(): string {
    return this.account.id;
  }

  owns(booking: Booking): boolean {
    return this.account.therapistProfileId === booking.therapistId;
  }

  /** Practitioners only have bookings once their profile is live. */
  async bookingsFrom(store: BookingStore): Promise<Booking[]> {
    return this.account.therapistProfileId ? store.findByTherapist(this.account.therapistProfileId) : [];
  }
}
