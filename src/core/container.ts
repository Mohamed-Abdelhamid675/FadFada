import { therapistRecords } from "@/data/therapists.mock";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { AuthGateway } from "./auth/AuthGateway";
import { LocalAuthGateway } from "./auth/LocalAuthGateway";
import { SupabaseAuthGateway } from "./auth/SupabaseAuthGateway";
import { DemoDataSeeder } from "./demo/DemoDataSeeder";
import {
  LocalApplicationStore,
  LocalBookingStore,
  LocalCallStore,
  LocalSessionNoteStore,
  LocalIntakeStore,
  LocalPatientStore,
  LocalPractitionerStore,
} from "./repositories/local/LocalStores";
import type { ApplicationStore, BookingStore, CallStore, IntakeStore, PatientStore, PractitionerStore, SessionNoteStore } from "./repositories/ports";
import {
  SupabaseApplicationStore,
  SupabaseBookingStore,
  SupabaseCallStore,
  SupabaseSessionNoteStore,
  SupabaseIntakeStore,
  SupabasePatientStore,
  SupabasePractitionerStore,
  SupabaseProviderDirectory,
} from "./repositories/supabase/SupabaseStores";
import { TherapistRepository } from "./repositories/TherapistRepository";
import { ApplicationReviewService } from "./services/ApplicationReviewService";
import { AuthService } from "./services/AuthService";
import { BookingService } from "./services/BookingService";
import { IntakeService } from "./services/IntakeService";
import { MatchingService } from "./services/MatchingService";
import { PractitionerOnboardingService } from "./services/PractitionerOnboardingService";
import { SessionCallService } from "./services/SessionCallService";
import { SessionNoteService } from "./services/SessionNoteService";
import { TherapistSearchService } from "./services/TherapistSearchService";
import { SupabaseVideoGateway } from "./video/SupabaseVideoGateway";
import type { VideoGateway } from "./video/VideoGateway";
import { LocalDocumentStorage, SupabaseDocumentStorage, type DocumentStorage } from "./storage/DocumentStorage";

/** Everything that stores data. One set for Supabase, one for the browser preview. */
interface Backend {
  gateway: AuthGateway;
  patients: PatientStore;
  practitioners: PractitionerStore;
  intakes: IntakeStore;
  applications: ApplicationStore;
  bookings: BookingStore;
  calls: CallStore;
  notes: SessionNoteStore;
  documents: DocumentStorage;
}

function supabaseBackend(): Backend {
  const db = getSupabase();
  return {
    gateway: new SupabaseAuthGateway(db),
    patients: new SupabasePatientStore(db),
    practitioners: new SupabasePractitionerStore(db),
    intakes: new SupabaseIntakeStore(db),
    applications: new SupabaseApplicationStore(db),
    bookings: new SupabaseBookingStore(db),
    calls: new SupabaseCallStore(db),
    notes: new SupabaseSessionNoteStore(db),
    documents: new SupabaseDocumentStorage(db),
  };
}

function localBackend(): Backend & { gateway: LocalAuthGateway } {
  return {
    gateway: new LocalAuthGateway(),
    patients: new LocalPatientStore(),
    practitioners: new LocalPractitionerStore(),
    intakes: new LocalIntakeStore(),
    applications: new LocalApplicationStore(),
    bookings: new LocalBookingStore(),
    calls: new LocalCallStore(),
    notes: new LocalSessionNoteStore(),
    documents: new LocalDocumentStorage(),
  };
}

/**
 * The one place where all services are created and wired together.
 * If Supabase keys are set in .env.local, data goes to the Supabase database;
 * otherwise the app runs in preview mode with browser storage and test accounts.
 * Screens never need to know which one is in use.
 */
class ServiceContainer {
  private static instance: ServiceContainer | undefined;

  /** True when using the real Supabase database. */
  readonly usesSupabase = isSupabaseConfigured;

  readonly auth: AuthService;
  readonly intake: IntakeService;
  readonly therapists: TherapistSearchService;
  readonly matching: MatchingService;
  readonly bookings: BookingService;
  readonly onboarding: PractitionerOnboardingService;
  readonly review: ApplicationReviewService;
  readonly calls: SessionCallService;
  readonly notes: SessionNoteService;
  /** Real video calls and AI notes. Null in preview mode, which keeps the test room. */
  readonly video: VideoGateway | null;
  /** Preview mode only: test accounts. Null when using Supabase. */
  readonly demo: DemoDataSeeder | null;

  private constructor() {
    const local = this.usesSupabase ? null : localBackend();
    const b: Backend = local ?? supabaseBackend();

    this.auth = new AuthService(b.gateway, b.patients, b.practitioners);
    this.intake = new IntakeService(b.intakes);
    const providers = this.usesSupabase ? new SupabaseProviderDirectory(getSupabase()) : null;
    this.therapists = new TherapistSearchService(new TherapistRepository(therapistRecords), providers && (() => providers.loadApproved()));
    this.matching = new MatchingService();
    this.bookings = new BookingService(b.bookings, this.therapists);
    this.calls = new SessionCallService(b.bookings, b.calls, b.patients);
    this.notes = new SessionNoteService(b.notes, b.bookings, b.applications);
    this.video = this.usesSupabase ? new SupabaseVideoGateway(getSupabase()) : null;
    this.onboarding = new PractitionerOnboardingService(this.auth, b.applications, b.documents);
    this.review = new ApplicationReviewService(b.applications, b.practitioners, b.documents);
    this.demo = local
      ? new DemoDataSeeder(local.gateway, local.patients, local.practitioners, local.applications, local.bookings, local.calls)
      : null;
  }

  static get(): ServiceContainer {
    return (ServiceContainer.instance ??= new ServiceContainer());
  }
}

export const services = ServiceContainer.get();
