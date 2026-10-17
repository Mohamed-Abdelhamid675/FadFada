import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase connection settings, read from the .env.local file.
 * When they are missing, the app runs in preview mode with browser storage.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

let client: SupabaseClient | null = null;

/** The one shared Supabase client for the browser. */
export function getSupabase(): SupabaseClient {
  if (!url || !anonKey) throw new Error("Supabase is not configured. Add the keys to .env.local.");
  return (client ??= createClient(url, anonKey, {
    auth: { persistSession: true, autoRefreshToken: true },
  }));
}
