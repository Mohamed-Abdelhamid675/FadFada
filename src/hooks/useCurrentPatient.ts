"use client";

import { useEffect, useState } from "react";
import { services } from "@/core/container";
import type { Patient } from "@/core/models/Patient";
import type { PractitionerAccount } from "@/core/models/PractitionerAccount";

interface SessionState {
  patient: Patient | null;
  practitioner: PractitionerAccount | null;
  /** False for a moment on first load while we read the browser's storage. */
  ready: boolean;
}

/** Who is signed in: a patient, a practitioner, or nobody. */
export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({ patient: null, practitioner: null, ready: false });

  useEffect(() => {
    const load = () =>
      setState({ patient: services.auth.currentPatient(), practitioner: services.auth.currentPractitioner(), ready: true });
    load();
    return services.auth.onChange(load);
  }, []);

  return state;
}

/** The signed-in patient, or null. */
export function useCurrentPatient(): { patient: Patient | null; ready: boolean } {
  const { patient, ready } = useSession();
  return { patient, ready };
}
