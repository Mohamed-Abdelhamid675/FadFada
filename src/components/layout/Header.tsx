"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MAIN_NAV, PATIENT_ACCOUNT_NAV, PRACTITIONER_ACCOUNT_NAV, isActivePath } from "@/config/navigation";
import { services } from "@/core/container";
import { useSession } from "@/hooks/useCurrentPatient";
import { useLocale } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils/cn";
import { ButtonLink } from "../ui/Button";
import { CloseIcon, GlobeIcon, MenuIcon } from "../ui/icons";
import { AccountMenu, type AccountSummary } from "./AccountMenu";
import { Logo } from "./Logo";

export function Header() {
  const { translator: tr, setLocale } = useLocale();
  const t = tr.t.nav;
  const pathname = usePathname();
  const router = useRouter();
  const { patient, practitioner, ready } = useSession();

  // The same menu for both kinds of account, with the right links for each.
  const account: AccountSummary | null = patient
    ? { name: patient.displayName(), email: patient.email, initial: patient.initial, links: PATIENT_ACCOUNT_NAV }
    : practitioner
      ? { name: practitioner.displayName(), email: practitioner.email, initial: practitioner.initial, links: PRACTITIONER_ACCOUNT_NAV }
      : null;

  // Signed-in people also get their most important page in the main bar (e.g. "My appointments").
  const navLinks = account ? [...MAIN_NAV, account.links[0]] : MAIN_NAV;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Close the mobile menu whenever the page changes.
  useEffect(() => setMobileOpen(false), [pathname]);

  // Add a soft shadow once the page is scrolled, so the header separates from the content.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const signOut = () => {
    services.auth.signOut();
    router.push("/");
  };

  const languageButton = (
    <button
      type="button"
      onClick={() => setLocale(tr.otherLocale)}
      lang={tr.otherLocale}
      className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-sand-100 hover:text-ink"
    >
      <GlobeIcon className="size-4" />
      {t.switchLanguage}
    </button>
  );

  return (
    <header
      className={cn(
        "sticky top-0 z-40 bg-sand-50/85 backdrop-blur-md transition-shadow",
        scrolled ? "shadow-[0_1px_0_rgb(0_0_0/0.06),0_8px_24px_-16px_rgb(0_0_0/0.15)]" : "",
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-6xl items-center gap-8 px-5 sm:px-6">
        <Logo tr={tr} />

        {/* Desktop navigation */}
        <nav className="hidden flex-1 items-center justify-center gap-5 lg:flex xl:gap-7" aria-label="Main">
          {navLinks.map((link) => {
            const active = isActivePath(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative whitespace-nowrap py-2 text-sm transition-colors xl:text-[15px]",
                  active ? "font-semibold text-ink" : "text-muted hover:text-ink",
                )}
              >
                {t[link.label]}
                {active && <span className="absolute inset-x-0 -bottom-0.5 mx-auto size-1.5 rounded-full bg-brand-500" />}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-1 lg:flex">
          {languageButton}
          {ready &&
            (account ? (
              <span className="ms-2">
                <AccountMenu account={account} onSignOut={signOut} />
              </span>
            ) : (
              <>
                <Link href="/signin" className="rounded-full px-4 py-2 text-sm font-semibold text-ink hover:bg-sand-100">
                  {t.signIn}
                </Link>
                <ButtonLink href="/signup" size="sm" className="ms-1 px-5">
                  {t.getStarted}
                </ButtonLink>
              </>
            ))}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? t.closeMenu : t.openMenu}
          className="ms-auto rounded-full p-2.5 text-ink hover:bg-sand-100 lg:hidden"
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <div className="border-t border-black/5 bg-sand-50 lg:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col px-5 py-4" aria-label="Main">
            {[...MAIN_NAV, ...(account?.links ?? [])].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-2xl px-4 py-3 text-base",
                  isActivePath(pathname, link.href) ? "bg-white font-semibold text-ink shadow-soft" : "text-muted hover:bg-white",
                )}
              >
                {t[link.label]}
              </Link>
            ))}
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-black/5 pt-4">
              {languageButton}
              {ready &&
                (account ? (
                  <button type="button" onClick={signOut} className="ms-auto rounded-full px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">
                    {t.signOut}
                  </button>
                ) : (
                  <div className="ms-auto flex gap-2">
                    <ButtonLink href="/signin" variant="secondary" size="sm">
                      {t.signIn}
                    </ButtonLink>
                    <ButtonLink href="/signup" size="sm">
                      {t.getStarted}
                    </ButtonLink>
                  </div>
                ))}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
