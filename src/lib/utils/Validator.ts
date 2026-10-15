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
}
