/** Small, reusable checks for form fields. */
export class Validator {
  private static readonly EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  static isFilled(value: string): boolean {
    return value.trim().length > 0;
  }

  static isEmail(value: string): boolean {
    return Validator.EMAIL_PATTERN.test(value.trim());
  }

  static hasMinLength(value: string, min: number): boolean {
    return value.length >= min;
  }

  /** Egyptian mobile numbers: 010, 011, 012 or 015 followed by 8 digits (with or without +20). */
  static isEgyptianMobile(value: string): boolean {
    return /^(\+?20|0)?1[0125]\d{8}$/.test(value.replace(/[\s-]/g, ""));
  }

  /** A whole number between min and max (inclusive). */
  static isIntegerBetween(value: string, min: number, max: number): boolean {
    if (!/^\d+$/.test(value.trim())) return false;
    const n = Number(value);
    return n >= min && n <= max;
  }

  /** A "YYYY-MM-DD" date later than today. */
  static isFutureDate(value: string): boolean {
    const date = new Date(value);
    return !Number.isNaN(date.getTime()) && date > new Date();
  }
}
