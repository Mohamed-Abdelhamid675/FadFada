"use client";

import { useEffect } from "react";
import { services } from "@/core/container";

/** Preview only: adds the test accounts to this browser the first time the app opens. Renders nothing. */
export function DemoDataLoader() {
  useEffect(() => {
    void services.demo?.seedIfNeeded();
  }, []);
  return null;
}
