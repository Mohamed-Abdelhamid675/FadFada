import { IntakeAnswers, type IntakeRecord } from "../models/IntakeAnswers";
import type { IntakeRepository } from "../repositories/IntakeRepository";

export type IntakeOutcome = "crisis" | "matched";

export class IntakeService {
  constructor(private readonly intakes: IntakeRepository) {}

  /** Saves the answers and says where the patient should go next. */
  submit(input: Omit<IntakeRecord, "completedAt">): IntakeOutcome {
    const answers = IntakeAnswers.create(input);
    this.intakes.save(answers);
    return answers.needsCrisisSupport() ? "crisis" : "matched";
  }

  findForPatient(patientId: string): IntakeAnswers | undefined {
    return this.intakes.findByPatient(patientId);
  }
}
