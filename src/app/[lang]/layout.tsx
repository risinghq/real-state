import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Bricolage_Grotesque } from "next/font/google";
import NextTopLoader from "nextjs-toploader";

import "../globals.css";
import Footer from "@/components/Layout/Footer";
import Header from "@/components/Layout/Header";
import { fill, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getI18n } from "@/i18n/server";
import { getCompany } from "@/lib/company";
import { accountsEnabled } from "@/lib/mail";
import { site } from "@/site.config";

const font = Bricolage_Grotesque({ subsets: ["latin"] });

const languageName = (locale: Locale) => getDictionary(locale).languageName;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  const { name } = await getCompany();
  return {
    metadataBase: new URL(site.url),
    title: {
      default: fill(t.meta.title, { name }),
      template: `%s | ${name}`,
    },
    description: t.meta.description,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { locale, t } = await getI18n();
  const { name, logo, logoDark, phone, email } = await getCompany();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className="color-scheme-light dark:color-scheme-dark"
      data-scroll-behavior="smooth"
    >
      {/* A page fills the first screen, so the footer always starts below it. */}
      <body
        className={`${font.className} bg-white antialiased dark:bg-black [&>main]:min-h-dvh`}
      >
        <NextTopLoader color="#07be8a" />
        <ThemeProvider
          attribute="class"
          enableSystem={true}
          defaultTheme="light"
        >
          <Header
            locale={locale}
            languageNames={{ es: languageName("es"), en: languageName("en") }}
            nav={t.nav}
            t={t.header}
            accounts={accountsEnabled()}
            company={{ name, logo, logoDark, phone, email }}
          />
          {children}
          <Footer />
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
