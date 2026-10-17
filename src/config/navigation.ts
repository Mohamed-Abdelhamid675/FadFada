import type { Dictionary } from "@/i18n/dictionaries/en";

/** A link in the header or footer. `label` is a key in the `nav` section of the dictionary. */
export interface NavLink {
  href: string;
  label: keyof Dictionary["nav"];
}

/** Main links shown in the header, in order. */
export const MAIN_NAV: NavLink[] = [
  { href: "/", label: "home" },
  { href: "/therapists", label: "therapists" },
  { href: "/how-it-works", label: "howItWorks" },
  { href: "/for-therapists", label: "forTherapists" },
  { href: "/about", label: "about" },
];

/** Links in the account menu for a signed-in patient. */
export const PATIENT_ACCOUNT_NAV: NavLink[] = [
  { href: "/bookings", label: "myBookings" },
  { href: "/intake", label: "myPreferences" },
];

/** Links in the account menu for a signed-in therapist, doctor or coach. */
export const PRACTITIONER_ACCOUNT_NAV: NavLink[] = [
  { href: "/practitioner/appointments", label: "myBookings" },
  { href: "/practitioner", label: "myApplication" },
];

/** Footer columns. `title` is a key in the `footer` section of the dictionary. */
export const FOOTER_NAV: { title: "platform" | "company"; links: NavLink[] }[] = [
  {
    title: "platform",
    links: [
      { href: "/therapists", label: "therapists" },
      { href: "/how-it-works", label: "howItWorks" },
      { href: "/signup", label: "getStarted" },
    ],
  },
  {
    title: "company",
    links: [
      { href: "/about", label: "about" },
      { href: "/for-therapists", label: "forTherapists" },
      // Preview only: the verification team's page. In the real product it sits behind a staff login.
      { href: "/admin/applications", label: "adminReview" },
    ],
  },
];

/** True when `href` is the current page (or a page inside it). */
export function isActivePath(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
