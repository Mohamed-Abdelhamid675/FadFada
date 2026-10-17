/** Who is signed in: a patient or a practitioner (therapist, doctor or coach). */
export type AccountRole = "patient" | "practitioner";

export interface Session {
  role: AccountRole;
  id: string;
}

/**
 * Remembers who is signed in on this browser (mock login, no server yet).
 * Other parts of the app can subscribe to be told when that changes.
 */
export class SessionStore {
  private static readonly KEY = "hc.session";
  /** Older versions stored only a patient id under this key. */
  private static readonly LEGACY_PATIENT_KEY = "hc.session.patientId";
  private static readonly EVENT = "hc:session-changed";

  get(): Session | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(SessionStore.KEY);
      if (raw) return JSON.parse(raw) as Session;
      const legacyId = window.localStorage.getItem(SessionStore.LEGACY_PATIENT_KEY);
      return legacyId ? { role: "patient", id: legacyId } : null;
    } catch {
      return null;
    }
  }

  set(session: Session | null): void {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(SessionStore.LEGACY_PATIENT_KEY);
    if (session) window.localStorage.setItem(SessionStore.KEY, JSON.stringify(session));
    else window.localStorage.removeItem(SessionStore.KEY);
    window.dispatchEvent(new Event(SessionStore.EVENT));
  }

  /** Calls `listener` whenever someone signs in or out. Returns an "unsubscribe" function. */
  subscribe(listener: () => void): () => void {
    window.addEventListener(SessionStore.EVENT, listener);
    window.addEventListener("storage", listener);
    return () => {
      window.removeEventListener(SessionStore.EVENT, listener);
      window.removeEventListener("storage", listener);
    };
  }
}
