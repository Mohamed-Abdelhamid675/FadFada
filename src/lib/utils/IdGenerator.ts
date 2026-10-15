export class IdGenerator {
  /** A random unique id, e.g. "pat_3f2a...". */
  static next(prefix: string): string {
    const random =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2) + Date.now().toString(36);
    return `${prefix}_${random}`;
  }
}
