import { therapistRecords } from "@/data/therapists.mock";
import { DemoDataSeeder } from "./demo/DemoDataSeeder";
import { ApplicationRepository } from "./repositories/ApplicationRepository";
import { BookingRepository } from "./repositories/BookingRepository";
import { CallRepository } from "./repositories/CallRepository";
import { IntakeRepository } from "./repositories/IntakeRepository";
import { PatientRepository } from "./repositories/PatientRepository";
import { PractitionerRepository } from "./repositories/PractitionerRepository";
import { TherapistRepository } from "./repositories/TherapistRepository";
import { ApplicationReviewService } from "./services/ApplicationReviewService";
import { AuthService } from "./services/AuthService";
import { BookingService } from "./services/BookingService";
import { IntakeService } from "./services/IntakeService";
import { MatchingService } from "./services/MatchingService";
import { PractitionerOnboardingService } from "./services/PractitionerOnboardingService";
import { SessionCallService } from "./services/SessionCallService";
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
  readonly onboarding: PractitionerOnboardingService;
  readonly review: ApplicationReviewService;
  readonly calls: SessionCallService;
  /** Preview only: test accounts. */
  readonly demo: DemoDataSeeder;

  private constructor() {
    const patientRepo = new PatientRepository();
    const practitionerRepo = new PractitionerRepository();
    const applicationRepo = new ApplicationRepository();
    const session = new SessionStore();
    const bookingRepo = new BookingRepository();
    const callRepo = new CallRepository();

    this.auth = new AuthService(patientRepo, practitionerRepo, session);
    this.intake = new IntakeService(new IntakeRepository());
    this.therapists = new TherapistSearchService(new TherapistRepository(therapistRecords));
    this.matching = new MatchingService();
    this.bookings = new BookingService(bookingRepo, this.therapists);
    this.calls = new SessionCallService(bookingRepo, callRepo, patientRepo);
    this.onboarding = new PractitionerOnboardingService(this.auth, applicationRepo);
    this.review = new ApplicationReviewService(applicationRepo, practitionerRepo);
    this.demo = new DemoDataSeeder(patientRepo, practitionerRepo, applicationRepo, bookingRepo, callRepo, session);
  }

  static get(): ServiceContainer {
    return (ServiceContainer.instance ??= new ServiceContainer());
  }
}

export const services = ServiceContainer.get();
