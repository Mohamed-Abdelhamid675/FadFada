import { CallRecord, type CallRecordData } from "../models/CallRecord";
import { LocalStorageRepository } from "./LocalStorageRepository";

export class CallRepository extends LocalStorageRepository<CallRecord, CallRecordData> {
  constructor() {
    super("hc.calls");
  }

  /** Calls for one session, oldest first. */
  findByBooking(bookingId: string): CallRecord[] {
    return this.findAll()
      .filter((c) => c.bookingId === bookingId)
      .sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime());
  }

  protected toRecord(entity: CallRecord): CallRecordData {
    return entity.toRecord();
  }
  protected fromRecord(record: CallRecordData): CallRecord {
    return CallRecord.fromRecord(record);
  }
  protected idOf(entity: CallRecord): string {
    return entity.id;
  }
}
