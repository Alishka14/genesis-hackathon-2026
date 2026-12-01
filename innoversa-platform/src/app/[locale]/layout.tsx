import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Tracker } from "@/components/layout/Tracker";
import { JsonLd } from "@/components/ui/primitives";
import { dict, HTML_LANG, isLocale, LOCALES } from "@/lib/i18n";
import { organizationLd, websiteLd } from "@/lib/seo/jsonld";
import { IS_PRODUCTION, SITE_URL } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "INNOVERSA GROUP — Project Supply Platform", template: "%s | INNOVERSA GROUP" },
  applicationName: "INNOVERSA GROUP",
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#101820", width: "device-width", initialScale: 1 };

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = dict(locale);
  return (
    <html lang={HTML_LANG[locale]}>
      <body className="min-h-dvh antialiased">
        <a href="#main" className="sr-only z-50 bg-accent px-4 py-3 font-semibold text-graphite focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
          {t.skip}
        </a>
        {!IS_PRODUCTION && (
          <div className="bg-graphite text-paper" role="note" data-testid="demo-banner">
            <p className="container-x mono py-2 text-[11px] tracking-[0.04em] md:text-xs">
              <span className="mr-2 bg-accent px-1.5 py-0.5 text-graphite">DEMO</span>
              {t.demoBanner}
            </p>
          </div>
        )}
        <Header locale={locale} />
        {locale === "kz" && (
          <p className="container-x mt-3 text-sm text-steel" role="note">
            Қазақша нұсқа — алдын ала аударма. {t.contentInRu}
          </p>
        )}
        <main id="main">{children}</main>
        <Footer locale={locale} />
        <Tracker />
        <JsonLd data={[organizationLd(), websiteLd(locale)]} />
      </body>
    </html>
  );
}
