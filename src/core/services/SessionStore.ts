/**
 * Remembers who is signed in on this browser (mock login, no server yet).
 * Other parts of the app can subscribe to be told when that changes.
 */
export class SessionStore {
  private static readonly KEY = "hc.session.patientId";
  private static readonly EVENT = "hc:session-changed";

  getPatientId(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(SessionStore.KEY);
  }

  setPatientId(id: string | null): void {
    if (typeof window === "undefined") return;
    if (id) window.localStorage.setItem(SessionStore.KEY, id);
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
