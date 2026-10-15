export class DateUtils {
  static startOfDay(date: Date): Date {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  static addDays(date: Date, days: number): Date {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  }

  static atHour(date: Date, hour: number): Date {
    const d = new Date(date);
    d.setHours(hour, 0, 0, 0);
    return d;
  }

  static isSameDay(a: Date, b: Date): boolean {
    return a.toDateString() === b.toDateString();
  }

  /** "2026-10-15", handy as a key for grouping slots by day. */
  static dayKey(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
}
