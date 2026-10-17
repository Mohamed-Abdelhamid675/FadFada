import { IntakeAnswers, type IntakeRecord } from "../models/IntakeAnswers";
import type { IntakeStore } from "../repositories/ports";

export type IntakeOutcome = "crisis" | "matched";

export class IntakeService {
  constructor(private readonly intakes: IntakeStore) {}

  /** Saves the answers and says where the patient should go next. */
  async submit(input: Omit<IntakeRecord, "completedAt">): Promise<IntakeOutcome> {
    const answers = IntakeAnswers.create(input);
    await this.intakes.save(answers);
    return answers.needsCrisisSupport() ? "crisis" : "matched";
  }

  findForPatient(patientId: string): Promise<IntakeAnswers | undefined> {
    return this.intakes.findByPatient(patientId);
  }
}
