import { cookies } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, Translator } from "./Translator";

/** For server components: reads the chosen language from the cookie (Arabic by default). */
export async function getTranslator(): Promise<Translator> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return new Translator(Translator.isLocale(value) ? value : DEFAULT_LOCALE);
}
