"use client";

import { createContext, createElement, useContext, useEffect, useState } from "react";
import { services } from "@/core/container";
import type { Patient } from "@/core/models/Patient";
import type { PractitionerAccount } from "@/core/models/PractitionerAccount";

interface SessionState {
  patient: Patient | null;
  practitioner: PractitionerAccount | null;
  /** False until we know who is signed in (this takes a moment, especially with the database). */
  ready: boolean;
}

const SessionContext = createContext<SessionState>({ patient: null, practitioner: null, ready: false });

/**
 * Looks up who is signed in once for the whole app, and again whenever
 * someone signs in or out. Every screen reads it with useSession().
 */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SessionState>({ patient: null, practitioner: null, ready: false });

  useEffect(() => {
    let active = true;
    const load = async () => {
      const current = await services.auth.current();
      if (active) setState({ ...current, ready: true });
    };
    void load();
    const unsubscribe = services.auth.onChange(() => void load());
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return createElement(SessionContext.Provider, { value: state }, children);
}

/** Who is signed in: a patient, a practitioner, or nobody. */
export function useSession(): SessionState {
  return useContext(SessionContext);
}

/** The signed-in patient, or null. */
export function useCurrentPatient(): { patient: Patient | null; ready: boolean } {
  const { patient, ready } = useSession();
  return { patient, ready };
}
