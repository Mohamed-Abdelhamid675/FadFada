import { therapistRecords } from "@/data/therapists.mock";
import { BookingRepository } from "./repositories/BookingRepository";
import { IntakeRepository } from "./repositories/IntakeRepository";
import { PatientRepository } from "./repositories/PatientRepository";
import { TherapistRepository } from "./repositories/TherapistRepository";
import { AuthService } from "./services/AuthService";
import { BookingService } from "./services/BookingService";
import { IntakeService } from "./services/IntakeService";
import { MatchingService } from "./services/MatchingService";
import { SessionStore } from "./services/SessionStore";
import { TherapistSearchService } from "./services/TherapistSearchService";

/**
 * The one place where all services are created and wired together.
 * Screens ask the container for a service instead of building their own,
 * so swapping mock storage for a real database later is a change here only.
 */
class ServiceContainer {
  private static instance: ServiceContainer | undefined;

  readonly auth: AuthService;
  readonly intake: IntakeService;
  readonly therapists: TherapistSearchService;
  readonly matching: MatchingService;
  readonly bookings: BookingService;

  private constructor() {
    const therapistRepo = new TherapistRepository(therapistRecords);

    this.auth = new AuthService(new PatientRepository(), new SessionStore());
    this.intake = new IntakeService(new IntakeRepository());
    this.therapists = new TherapistSearchService(therapistRepo);
    this.matching = new MatchingService();
    this.bookings = new BookingService(new BookingRepository(), this.therapists);
  }

  static get(): ServiceContainer {
    return (ServiceContainer.instance ??= new ServiceContainer());
  }
}

export const services = ServiceContainer.get();
