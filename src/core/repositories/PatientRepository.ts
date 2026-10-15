import { Patient, type PatientRecord } from "../models/Patient";
import { LocalStorageRepository } from "./LocalStorageRepository";

export class PatientRepository extends LocalStorageRepository<Patient, PatientRecord> {
  constructor() {
    super("hc.patients");
  }

  findByEmail(email: string): Patient | undefined {
    const normalized = email.trim().toLowerCase();
    return this.findAll().find((p) => p.email === normalized);
  }

  protected toRecord(entity: Patient): PatientRecord {
    return entity.toRecord();
  }
  protected fromRecord(record: PatientRecord): Patient {
    return Patient.fromRecord(record);
  }
  protected idOf(entity: Patient): string {
    return entity.id;
  }
}
