import { PractitionerAccount, type PractitionerAccountRecord } from "../models/PractitionerAccount";
import { LocalStorageRepository } from "./LocalStorageRepository";

export class PractitionerRepository extends LocalStorageRepository<PractitionerAccount, PractitionerAccountRecord> {
  constructor() {
    super("hc.practitioners");
  }

  findByEmail(email: string): PractitionerAccount | undefined {
    const normalized = email.trim().toLowerCase();
    return this.findAll().find((p) => p.email === normalized);
  }

  protected toRecord(entity: PractitionerAccount): PractitionerAccountRecord {
    return entity.toRecord();
  }
  protected fromRecord(record: PractitionerAccountRecord): PractitionerAccount {
    return PractitionerAccount.fromRecord(record);
  }
  protected idOf(entity: PractitionerAccount): string {
    return entity.id;
  }
}
