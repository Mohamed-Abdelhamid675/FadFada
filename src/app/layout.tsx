import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { APP_CONFIG } from "@/config/app";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { getTranslator } from "@/i18n/server";
import "./globals.css";

/** Cairo reads well in both Arabic and English. */
const cairo = Cairo({ variable: "--font-cairo", subsets: ["arabic", "latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getTranslator();
  return { title: tr.pick(APP_CONFIG.name), description: tr.t.home.subtitle };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const translator = await getTranslator();

  return (
    // lang and dir switch the whole page between Arabic (right-to-left) and English.
    <html lang={translator.locale} dir={translator.dir}>
      <body className={`${cairo.variable} font-sans antialiased`}>
        <LocaleProvider locale={translator.locale}>
          <Header />
          <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
          <Footer translator={translator} />
        </LocaleProvider>
      </body>
    </html>
  );
}
