import type { Repository } from "./Repository";

/**
 * A repository that keeps records in the browser's localStorage.
 * Subclasses only say how to turn an object into a plain record and back.
 *
 * This is for the mock version only: data lives in one browser and is never
 * sent anywhere. Real patient data will need a secure server database.
 */
export abstract class LocalStorageRepository<TEntity, TRecord> implements Repository<TEntity> {
  protected constructor(private readonly storageKey: string) {}

  protected abstract toRecord(entity: TEntity): TRecord;
  protected abstract fromRecord(record: TRecord): TEntity;
  protected abstract idOf(entity: TEntity): string;

  findAll(): TEntity[] {
    return Object.values(this.readAll()).map((r) => this.fromRecord(r));
  }

  findById(id: string): TEntity | undefined {
    const record = this.readAll()[id];
    return record ? this.fromRecord(record) : undefined;
  }

  save(entity: TEntity): void {
    const all = this.readAll();
    all[this.idOf(entity)] = this.toRecord(entity);
    this.writeAll(all);
  }

  delete(id: string): void {
    const all = this.readAll();
    delete all[id];
    this.writeAll(all);
  }

  private get storage(): Storage | null {
    return typeof window === "undefined" ? null : window.localStorage;
  }

  private readAll(): Record<string, TRecord> {
    try {
      const raw = this.storage?.getItem(this.storageKey);
      return raw ? (JSON.parse(raw) as Record<string, TRecord>) : {};
    } catch {
      return {};
    }
  }

  private writeAll(all: Record<string, TRecord>): void {
    this.storage?.setItem(this.storageKey, JSON.stringify(all));
  }
}
