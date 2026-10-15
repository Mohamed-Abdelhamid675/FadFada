/**
 * Crisis numbers shown on every crisis screen.
 *
 * IMPORTANT: confirm these numbers with the General Secretariat of Mental Health
 * and Addiction Treatment before launch, and re-check them regularly.
 */
export interface CrisisLine {
  id: "mentalHealthHotline" | "mentalHealthLandline" | "ambulance";
  phone: string;
}

export const EGYPT_CRISIS_LINES: CrisisLine[] = [
  { id: "mentalHealthHotline", phone: "08008880700" },
  { id: "mentalHealthLandline", phone: "0220816831" },
  { id: "ambulance", phone: "123" },
];
