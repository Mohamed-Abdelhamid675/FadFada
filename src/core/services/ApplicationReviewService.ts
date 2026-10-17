import type { CheckResult, PractitionerApplication } from "../models/PractitionerApplication";
import type { PractitionerAccount } from "../models/PractitionerAccount";
import type { VerificationCheckId } from "../policies/PractitionerPolicy";
import type { ApplicationRepository } from "../repositories/ApplicationRepository";
import type { PractitionerRepository } from "../repositories/PractitionerRepository";

/**
 * Used by the FadFada team to verify practitioners: they work through each
 * check (identity, licence, syndicate, qualification, interview) and then
 * approve, ask for more information, or reject.
 */
export class ApplicationReviewService {
  constructor(
    private readonly applications: ApplicationRepository,
    private readonly practitioners: PractitionerRepository,
  ) {}

  list(): PractitionerApplication[] {
    return this.applications.findAllNewestFirst();
  }

  get(id: string): PractitionerApplication | undefined {
    return this.applications.findById(id);
  }

  accountFor(id: string): PractitionerAccount | undefined {
    return this.practitioners.findById(id);
  }

  setCheck(id: string, check: VerificationCheckId, result: CheckResult): PractitionerApplication {
    return this.change(id, (a) => a.setCheck(check, result));
  }

  /** Preview shortcut for testing: marks every check as verified in one go. */
  verifyAllChecks(id: string): PractitionerApplication {
    return this.change(id, (a) => a.checks().forEach((c) => a.setCheck(c.id, "passed")));
  }

  approve(id: string): PractitionerApplication {
    return this.change(id, (a) => a.approve());
  }

  requestInfo(id: string, note: string): PractitionerApplication {
    return this.change(id, (a) => a.requestInfo(note));
  }

  reject(id: string, note: string): PractitionerApplication {
    return this.change(id, (a) => a.reject(note));
  }

  private change(id: string, action: (a: PractitionerApplication) => void): PractitionerApplication {
    const application = this.applications.findById(id);
    if (!application) throw new Error(`Application ${id} not found`);
    action(application);
    this.applications.save(application);
    return application;
  }
}
