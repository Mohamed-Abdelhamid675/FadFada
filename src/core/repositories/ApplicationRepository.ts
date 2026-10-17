import { PractitionerApplication, type ApplicationRecord } from "../models/PractitionerApplication";
import { LocalStorageRepository } from "./LocalStorageRepository";

export class ApplicationRepository extends LocalStorageRepository<PractitionerApplication, ApplicationRecord> {
  constructor() {
    super("hc.applications");
  }

  /** Newest first. */
  findAllNewestFirst(): PractitionerApplication[] {
    return this.findAll().sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
  }

  protected toRecord(entity: PractitionerApplication): ApplicationRecord {
    return entity.toRecord();
  }
  protected fromRecord(record: ApplicationRecord): PractitionerApplication {
    return PractitionerApplication.fromRecord(record);
  }
  protected idOf(entity: PractitionerApplication): string {
    return entity.id;
  }
}
