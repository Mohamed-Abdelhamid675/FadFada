import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { DemoDataLoader } from "@/components/demo/DemoDataLoader";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ConfirmProvider } from "@/components/ui/ConfirmDialog";
import { SessionProvider } from "@/hooks/useCurrentPatient";
import { APP_CONFIG } from "@/config/app";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { getTranslator } from "@/i18n/server";
import "./globals.css";

/** IBM Plex Sans Arabic: a clean, professional typeface designed for both Arabic and English. */
const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-plex-arabic",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getTranslator();
  return { title: tr.pick(APP_CONFIG.name), description: tr.t.home.subtitle };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const translator = await getTranslator();

  return (
    // lang and dir switch the whole page between Arabic (right-to-left) and English.
    <html lang={translator.locale} dir={translator.dir}>
      <body className={`${plexArabic.variable} font-sans antialiased`}>
        <LocaleProvider locale={translator.locale}>
          <SessionProvider>
            <ConfirmProvider>
              <DemoDataLoader />
              <Header />
              <main className="mx-auto max-w-6xl px-5 py-10 sm:px-6">{children}</main>
              <Footer translator={translator} />
            </ConfirmProvider>
          </SessionProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
