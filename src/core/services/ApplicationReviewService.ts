import type { CheckResult, DocumentMeta, PractitionerApplication } from "../models/PractitionerApplication";
import type { PractitionerAccount } from "../models/PractitionerAccount";
import type { VerificationCheckId } from "../policies/PractitionerPolicy";
import type { ApplicationStore, PractitionerStore } from "../repositories/ports";
import type { DocumentStorage } from "../storage/DocumentStorage";

/**
 * Used by the FadFada team to verify practitioners: they work through each
 * check (identity, licence, syndicate, qualification, interview) and then
 * approve, ask for more information, or reject.
 */
export class ApplicationReviewService {
  constructor(
    private readonly applications: ApplicationStore,
    private readonly practitioners: PractitionerStore,
    private readonly documents: DocumentStorage,
  ) {}

  list(): Promise<PractitionerApplication[]> {
    return this.applications.findAllNewestFirst();
  }

  get(id: string): Promise<PractitionerApplication | undefined> {
    return this.applications.findById(id);
  }

  accountFor(id: string): Promise<PractitionerAccount | undefined> {
    return this.practitioners.findById(id);
  }

  /** A short-lived link to open an uploaded document, when files are kept (real mode). */
  documentLink(meta: DocumentMeta): Promise<string | null> {
    return this.documents.viewUrl(meta);
  }

  setCheck(id: string, check: VerificationCheckId, result: CheckResult): Promise<PractitionerApplication> {
    return this.change(id, (a) => a.setCheck(check, result));
  }

  /** Preview shortcut for testing: marks every check as verified in one go. */
  verifyAllChecks(id: string): Promise<PractitionerApplication> {
    return this.change(id, (a) => a.checks().forEach((c) => a.setCheck(c.id, "passed")));
  }

  approve(id: string): Promise<PractitionerApplication> {
    return this.change(id, (a) => a.approve());
  }

  requestInfo(id: string, note: string): Promise<PractitionerApplication> {
    return this.change(id, (a) => a.requestInfo(note));
  }

  reject(id: string, note: string): Promise<PractitionerApplication> {
    return this.change(id, (a) => a.reject(note));
  }

  private async change(id: string, action: (a: PractitionerApplication) => void): Promise<PractitionerApplication> {
    const application = await this.applications.findById(id);
    if (!application) throw new Error(`Application ${id} not found`);
    action(application);
    await this.applications.save(application);
    return application;
  }
}
