import type { Locale, LocalizedText } from "@/core/types";
import { ar } from "./dictionaries/ar";
import { en, type Dictionary } from "./dictionaries/en";

export const DEFAULT_LOCALE: Locale = "ar";
export const LOCALE_COOKIE = "hc.locale";

const DICTIONARIES: Record<Locale, Dictionary> = { ar, en };

/**
 * Everything language-related in one class: the text dictionary,
 * text direction (right-to-left for Arabic), and number/date/price formatting.
 */
export class Translator {
  /** Formats used by the browser's built-in Intl tools. Arabic uses Egyptian formatting. */
  private static readonly INTL_LOCALE: Record<Locale, string> = { ar: "ar-EG", en: "en-GB" };

  readonly t: Dictionary;

  constructor(public readonly locale: Locale) {
    this.t = DICTIONARIES[locale];
  }

  static isLocale(value: unknown): value is Locale {
    return value === "ar" || value === "en";
  }

  get dir(): "rtl" | "ltr" {
    return this.locale === "ar" ? "rtl" : "ltr";
  }

  get otherLocale(): Locale {
    return this.locale === "ar" ? "en" : "ar";
  }

  /** Fills {placeholders}: format("Hi, {name}", { name: "Mona" }) -> "Hi, Mona". */
  format(template: string, values: Record<string, string | number>): string {
    return template.replace(/\{(\w+)\}/g, (match, key: string) =>
      key in values ? this.formatValue(values[key]) : match,
    );
  }

  /** Picks the right language from text stored in both languages. */
  pick(text: LocalizedText): string {
    return text[this.locale];
  }

  number(value: number): string {
    return new Intl.NumberFormat(this.intlLocale).format(value);
  }

  price(amountEGP: number): string {
    return new Intl.NumberFormat(this.intlLocale, {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    }).format(amountEGP);
  }

  /** "Thursday 15 October" / "الخميس ١٥ أكتوبر" */
  date(value: Date): string {
    return new Intl.DateTimeFormat(this.intlLocale, { weekday: "long", day: "numeric", month: "long" }).format(value);
  }

  /** "15 March 1988" / "١٥ مارس ١٩٨٨": for dates where the year matters, like birth dates. */
  fullDate(value: Date): string {
    return new Intl.DateTimeFormat(this.intlLocale, { day: "numeric", month: "long", year: "numeric" }).format(value);
  }

  shortDate(value: Date): string {
    return new Intl.DateTimeFormat(this.intlLocale, { weekday: "short", day: "numeric", month: "short" }).format(value);
  }

  time(value: Date): string {
    return new Intl.DateTimeFormat(this.intlLocale, { hour: "numeric", minute: "2-digit" }).format(value);
  }

  private get intlLocale(): string {
    return Translator.INTL_LOCALE[this.locale];
  }

  private formatValue(value: string | number): string {
    return typeof value === "number" ? this.number(value) : value;
  }
}
