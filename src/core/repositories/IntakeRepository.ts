import { IntakeAnswers, type IntakeRecord } from "../models/IntakeAnswers";
import { LocalStorageRepository } from "./LocalStorageRepository";

/** One intake per patient, stored under the patient's id. */
export class IntakeRepository extends LocalStorageRepository<IntakeAnswers, IntakeRecord> {
  constructor() {
    super("hc.intakes");
  }

  findByPatient(patientId: string): IntakeAnswers | undefined {
    return this.findById(patientId);
  }

  protected toRecord(entity: IntakeAnswers): IntakeRecord {
    return entity.toRecord();
  }
  protected fromRecord(record: IntakeRecord): IntakeAnswers {
    return IntakeAnswers.fromRecord(record);
  }
  protected idOf(entity: IntakeAnswers): string {
    return entity.patientId;
  }
}
