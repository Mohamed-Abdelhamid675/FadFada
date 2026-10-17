/**
 * Keeps records in the browser's localStorage (the preview version, before Supabase is set up).
 * Subclasses only say how to turn an object into a plain record and back.
 *
 * Data stays in this one browser and is never sent anywhere.
 */
export abstract class LocalStorageRepository<TEntity, TRecord> {
  protected constructor(private readonly storageKey: string) {}

  protected abstract toRecord(entity: TEntity): TRecord;
  protected abstract fromRecord(record: TRecord): TEntity;
  protected abstract idOf(entity: TEntity): string;

  async findAll(): Promise<TEntity[]> {
    return this.all();
  }

  async findById(id: string): Promise<TEntity | undefined> {
    const record = this.readAll()[id];
    return record ? this.fromRecord(record) : undefined;
  }

  async save(entity: TEntity): Promise<void> {
    const all = this.readAll();
    all[this.idOf(entity)] = this.toRecord(entity);
    this.writeAll(all);
  }

  /** Every stored object, for subclasses to filter. */
  protected all(): TEntity[] {
    return Object.values(this.readAll()).map((r) => this.fromRecord(r));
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
