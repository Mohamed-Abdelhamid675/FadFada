"use client";

import { useMemo } from "react";
import { SessionViewer } from "@/core/models/SessionViewer";
import { useSession } from "./useCurrentPatient";

/** The signed-in person as a SessionViewer (client or practitioner), for appointment pages. */
export function useSessionViewer() {
  const session = useSession();
  const viewer = useMemo(() => {
    if (session.patient) return SessionViewer.forPatient(session.patient);
    if (session.practitioner) return SessionViewer.forPractitioner(session.practitioner);
    return null;
  }, [session.patient, session.practitioner]);
  return { ...session, viewer };
}
