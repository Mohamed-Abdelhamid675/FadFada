/**
 * Crisis numbers shown on every crisis screen.
 *
 * IMPORTANT: confirm these numbers with the General Secretariat of Mental Health
 * and Addiction Treatment before launch, and re-check them regularly.
 */
export interface CrisisLine {
  id: "mentalHealthHotline" | "mentalHealthLandline" | "ambulance";
  /** The number to dial. */
  phone: string;
  /** The same number grouped so it is easy to read. */
  display: string;
}

export const EGYPT_CRISIS_LINES: CrisisLine[] = [
  { id: "mentalHealthHotline", phone: "08008880700", display: "0800 888 0700" },
  { id: "mentalHealthLandline", phone: "0220816831", display: "02 2081 6831" },
  { id: "ambulance", phone: "123", display: "123" },
];
