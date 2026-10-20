import type { Gender } from "../types";

/**
 * An Egyptian national ID number (الرقم القومي), 14 digits:
 *
 *   C YYMMDD GG SSS G X
 *   │ │      │  │   │ └ check digit
 *   │ │      │  │   └── gender: odd = male, even = female
 *   │ │      │  └────── sequence number
 *   │ │      └───────── governorate of birth
 *   │ └──────────────── date of birth
 *   └────────────────── century: 2 = 1900s, 3 = 2000s
 *
 * Checking the format catches typing mistakes early. It does NOT prove the
 * card is real: the team still checks it against the uploaded card photos.
 */
export class EgyptianNationalId {
  /** Governorate codes used in national ID numbers. 88 = born abroad. */
  static readonly GOVERNORATES: Record<string, { ar: string; en: string }> = {
    "01": { ar: "القاهرة", en: "Cairo" },
    "02": { ar: "الإسكندرية", en: "Alexandria" },
    "03": { ar: "بورسعيد", en: "Port Said" },
    "04": { ar: "السويس", en: "Suez" },
    "11": { ar: "دمياط", en: "Damietta" },
    "12": { ar: "الدقهلية", en: "Dakahlia" },
    "13": { ar: "الشرقية", en: "Sharqia" },
    "14": { ar: "القليوبية", en: "Qalyubia" },
    "15": { ar: "كفر الشيخ", en: "Kafr El Sheikh" },
    "16": { ar: "الغربية", en: "Gharbia" },
    "17": { ar: "المنوفية", en: "Monufia" },
    "18": { ar: "البحيرة", en: "Beheira" },
    "19": { ar: "الإسماعيلية", en: "Ismailia" },
    "21": { ar: "الجيزة", en: "Giza" },
    "22": { ar: "بني سويف", en: "Beni Suef" },
    "23": { ar: "الفيوم", en: "Fayoum" },
    "24": { ar: "المنيا", en: "Minya" },
    "25": { ar: "أسيوط", en: "Asyut" },
    "26": { ar: "سوهاج", en: "Sohag" },
    "27": { ar: "قنا", en: "Qena" },
    "28": { ar: "أسوان", en: "Aswan" },
    "29": { ar: "الأقصر", en: "Luxor" },
    "31": { ar: "البحر الأحمر", en: "Red Sea" },
    "32": { ar: "الوادي الجديد", en: "New Valley" },
    "33": { ar: "مطروح", en: "Matrouh" },
    "34": { ar: "شمال سيناء", en: "North Sinai" },
    "35": { ar: "جنوب سيناء", en: "South Sinai" },
    "88": { ar: "خارج مصر", en: "Born abroad" },
  };

  private constructor(
    public readonly value: string,
    public readonly birthDate: Date,
    public readonly governorateCode: string,
    public readonly gender: Gender,
  ) {}

  /** Returns the parsed ID, or null if the number cannot be a valid Egyptian ID. */
  static parse(input: string): EgyptianNationalId | null {
    const value = EgyptianNationalId.normalize(input);
    if (!/^[23]\d{13}$/.test(value)) return null;

    const century = value[0] === "2" ? 1900 : 2000;
    const year = century + Number(value.slice(1, 3));
    const month = Number(value.slice(3, 5));
    const day = Number(value.slice(5, 7));
    const birthDate = new Date(year, month - 1, day);
    const realDate = birthDate.getFullYear() === year && birthDate.getMonth() === month - 1 && birthDate.getDate() === day;
    if (!realDate || birthDate > new Date()) return null;

    const governorateCode = value.slice(7, 9);
    if (!(governorateCode in EgyptianNationalId.GOVERNORATES)) return null;

    const gender: Gender = Number(value[12]) % 2 === 1 ? "male" : "female";
    return new EgyptianNationalId(value, birthDate, governorateCode, gender);
  }

  /** Accepted at sign-up: any 14 digits. parse() still decodes the details when the number follows the official layout. */
  static isValid(input: string): boolean {
    return /^\d{14}$/.test(EgyptianNationalId.normalize(input));
  }

  /** Accepts Arabic-Indic digits (٠١٢…) and spaces, and returns plain digits. */
  static normalize(input: string): string {
    return input.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/\s|-/g, "");
  }

  get governorate(): { ar: string; en: string } {
    return EgyptianNationalId.GOVERNORATES[this.governorateCode];
  }

  ageOn(date = new Date()): number {
    let age = date.getFullYear() - this.birthDate.getFullYear();
    const hadBirthday =
      date.getMonth() > this.birthDate.getMonth() ||
      (date.getMonth() === this.birthDate.getMonth() && date.getDate() >= this.birthDate.getDate());
    if (!hadBirthday) age--;
    return age;
  }
}
