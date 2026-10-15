"use client";

import { useEffect, useState } from "react";
import { services } from "@/core/container";
import type { Patient } from "@/core/models/Patient";

/**
 * The signed-in patient, or null.
 * `ready` is false for a moment on first load while we read the browser's storage.
 */
export function useCurrentPatient(): { patient: Patient | null; ready: boolean } {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => {
      setPatient(services.auth.currentPatient());
      setReady(true);
    };
    load();
    return services.auth.onChange(load);
  }, []);

  return { patient, ready };
}
