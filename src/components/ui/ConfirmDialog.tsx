"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { Button } from "./Button";

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  /** "danger" makes the confirm button red, for actions like cancelling or deleting. */
  tone?: "default" | "danger";
}

type Confirm = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<Confirm | null>(null);

/**
 * Shows the app's own confirmation dialog instead of the browser's plain pop-up.
 * Use it with: `const confirm = useConfirm(); if (await confirm({...})) { ... }`
 */
export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((answer: boolean) => void) | null>(null);

  const confirm = useCallback<Confirm>((next) => {
    setOptions(next);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = useCallback((answer: boolean) => {
    resolver.current?.(answer);
    resolver.current = null;
    setOptions(null);
  }, []);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {options && <Dialog options={options} onClose={close} />}
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): Confirm {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error("useConfirm must be used inside <ConfirmProvider>");
  return confirm;
}

function Dialog({ options, onClose }: { options: ConfirmOptions; onClose: (answer: boolean) => void }) {
  const confirmButton = useRef<HTMLButtonElement>(null);

  // Focus the main button, and close with Escape.
  useEffect(() => {
    confirmButton.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center" role="presentation">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => onClose(false)} />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        className="relative w-full max-w-md rounded-3xl bg-white p-7 shadow-[0_30px_60px_-20px_rgb(31_42_44/0.4)]"
      >
        <h2 id="confirm-title" className="text-xl font-semibold">
          {options.title}
        </h2>
        <p id="confirm-message" className="mt-3 leading-relaxed text-muted">
          {options.message}
        </p>
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => onClose(false)}>
            {options.cancelLabel}
          </Button>
          <Button
            ref={confirmButton}
            onClick={() => onClose(true)}
            className={cn(options.tone === "danger" && "bg-red-600 hover:bg-red-700")}
          >
            {options.confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
