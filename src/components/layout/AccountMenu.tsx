"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { NavLink } from "@/config/navigation";
import { useTranslator } from "@/i18n/LocaleProvider";
import { ChevronDownIcon } from "../ui/icons";

export interface AccountSummary {
  name: string;
  email: string;
  initial: string;
  links: NavLink[];
}

/** The signed-in user's dropdown: their name, account links and sign out. Works for patients and practitioners. */
export function AccountMenu({ account, onSignOut }: { account: AccountSummary; onSignOut: () => void }) {
  const tr = useTranslator();
  const t = tr.t.nav;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close when clicking outside the menu or pressing Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full py-1 pe-2 ps-1 text-sm font-medium text-ink ring-1 ring-black/10 hover:bg-sand-100"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700">{account.initial}</span>
        <span className="max-w-32 truncate">{account.name}</span>
        <ChevronDownIcon className="size-4 text-muted" />
      </button>

      {open && (
        <div role="menu" className="absolute end-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-black/10">
          <div className="border-b border-black/5 px-4 py-3">
            <p className="text-xs text-muted">{t.signedInAs}</p>
            <p className="truncate text-sm font-medium text-ink">{account.email}</p>
          </div>
          <div className="py-1">
            {account.links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="block px-4 py-2.5 text-sm text-ink hover:bg-sand-100"
              >
                {t[link.label]}
              </Link>
            ))}
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => (setOpen(false), onSignOut())}
            className="block w-full border-t border-black/5 px-4 py-2.5 text-start text-sm text-red-700 hover:bg-red-50"
          >
            {t.signOut}
          </button>
        </div>
      )}
    </div>
  );
}
