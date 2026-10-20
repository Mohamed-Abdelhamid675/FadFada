/**
 * Loads Daily's browser library from its CDN the first time a call opens,
 * so the app doesn't need it installed. Only the parts we use are typed here.
 */
export interface DailyParticipant {
  session_id: string;
  local: boolean;
}

export interface DailyCall {
  join(options: { url: string; token: string; startVideoOff?: boolean }): Promise<unknown>;
  leave(): Promise<void>;
  destroy(): Promise<void>;
  participants(): Record<string, DailyParticipant> & { local: DailyParticipant };
  startTranscription(options?: { language?: string; punctuate?: boolean }): void;
  stopTranscription(): void;
  on(event: string, handler: (event: Record<string, unknown>) => void): DailyCall;
}

interface DailyIframeStatic {
  createFrame(parent: HTMLElement, options: Record<string, unknown>): DailyCall;
}

declare global {
  interface Window {
    DailyIframe?: DailyIframeStatic;
  }
}

const SCRIPT_URL = "https://unpkg.com/@daily-co/daily-js";
let loading: Promise<DailyIframeStatic> | null = null;

export function loadDaily(): Promise<DailyIframeStatic> {
  if (window.DailyIframe) return Promise.resolve(window.DailyIframe);
  return (loading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => (window.DailyIframe ? resolve(window.DailyIframe) : reject(new Error("Daily did not load")));
    script.onerror = () => {
      loading = null;
      reject(new Error("Could not load the video library"));
    };
    document.head.appendChild(script);
  }));
}
