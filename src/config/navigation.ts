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

/** Links in the account menu, shown only when signed in. */
export const ACCOUNT_NAV: NavLink[] = [
  { href: "/bookings", label: "myBookings" },
  { href: "/intake", label: "myPreferences" },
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
    ],
  },
];

/** True when `href` is the current page (or a page inside it). */
export function isActivePath(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
