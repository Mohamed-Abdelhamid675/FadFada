"use client";

import { useEffect, useState } from "react";
import { services } from "@/core/container";

/**
 * Loads approved providers into the therapist list and re-renders when they arrive.
 * Returns a number that changes each time, for use in useMemo dependencies.
 */
export function useTherapistDirectory(): number {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const stop = services.therapists.subscribe(() => setVersion((v) => v + 1));
    void services.therapists.refresh();
    return stop;
  }, []);
  return version;
}
