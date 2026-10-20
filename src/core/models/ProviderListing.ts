import type { PractitionerType } from "../policies/PractitionerPolicy";
import type { LocalizedText } from "../types";
import type { PractitionerProfile } from "./PractitionerApplication";
import type { Credential, TherapistRecord, WeeklyAvailability } from "./Therapist";

/** What the database shares about an approved provider (no ID number, phone or documents). */
export interface ApprovedProviderRow {
  id: string;
  type: PractitionerType;
  profile: Omit<PractitionerProfile, "phone">;
  approvedAt: string;
}

/**
 * Turns an approved provider into a "Find a therapist" listing.
 * Sign-up does not ask for price or hours yet, so every new provider starts with the defaults below.
 */
export class ProviderListing {
  static readonly DEFAULT_PRICE_EGP = 500;
  static readonly DEFAULT_SESSION_MINUTES = 50;
  /** Sunday to Thursday, 5 pm to 9 pm. */
  static readonly DEFAULT_HOURS: WeeklyAvailability[] = [0, 1, 2, 3, 4].map((weekday) => ({ weekday, startHour: 17, endHour: 21 }));

  private static readonly TITLES: Record<PractitionerType, LocalizedText> = {
    psychiatrist: { ar: "طبيب نفسي", en: "Psychiatrist" },
    psychotherapist: { ar: "معالج نفسي", en: "Psychotherapist" },
    coach: { ar: "مدرب حياة", en: "Life coach" },
  };

  private static readonly REVIEWED_BY: LocalizedText = { ar: "فريق فضفضة", en: "Fadfada team" };

  static toTherapistRecord(row: ApprovedProviderRow): TherapistRecord {
    const p = row.profile;
    const isCoach = row.type === "coach";
    const credential = (type: Credential["type"], title: LocalizedText): Credential => ({
      type,
      title,
      issuer: ProviderListing.REVIEWED_BY,
      verified: true,
    });
    return {
      id: row.id,
      email: "",
      name: { ar: p.fullNameAr || p.fullNameEn, en: p.fullNameEn || p.fullNameAr },
      title: ProviderListing.TITLES[row.type],
      bio: { ar: p.bio, en: p.bio },
      kind: isCoach ? "coach" : "therapist",
      gender: p.gender,
      languages: p.languages?.length ? p.languages : ["ar"],
      specialties: p.specialties ?? [],
      yearsExperience: p.yearsExperience ?? 0,
      tier: "regular",
      priceEGP: ProviderListing.DEFAULT_PRICE_EGP,
      sessionMinutes: ProviderListing.DEFAULT_SESSION_MINUTES,
      faithSensitive: false,
      credentials: [
        credential("nationalId", { ar: "بطاقة الرقم القومي", en: "National ID" }),
        isCoach
          ? credential("training", { ar: "شهادة إرشاد", en: "Coaching certificate" })
          : credential("license", { ar: "ترخيص مزاولة المهنة", en: "Practice license" }),
      ],
      availability: ProviderListing.DEFAULT_HOURS,
      trust: { patientsWithData: 0, outcomeImprovement: 0, alignment: 0, reviewRating: 0, reviewCount: 0, reliability: 0 },
      joinedAt: row.approvedAt,
    };
  }
}
