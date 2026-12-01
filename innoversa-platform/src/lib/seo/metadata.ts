import type { Metadata } from "next";
import { HREFLANG, LOCALES, type Locale } from "../i18n";
import { COMPANY, IS_PRODUCTION, SITE_URL } from "../site";

type Args = {
  locale: Locale;
  /** Path without locale, with leading and trailing slash, e.g. "/catalog/". */
  path: string;
  title: string;
  description: string;
  noindex?: boolean;
  /** Use the title as-is, without the " | INNOVERSA GROUP" template suffix. */
  absoluteTitle?: boolean;
  ogType?: "website" | "article";
};

/**
 * One place that builds every page's <head>: unique title, description,
 * self-referencing canonical, hreflang alternates, Open Graph and robots.
 * The demo is always noindex (§26); production follows `noindex` per page.
 */
export function pageMetadata({ locale, path, title, description, noindex, absoluteTitle, ogType = "website" }: Args): Metadata {
  const url = `${SITE_URL}/${locale}${path}`;
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[HREFLANG[l]] = `${SITE_URL}/${l}${path}`;
  languages["x-default"] = `${SITE_URL}/ru${path}`;
  const index = IS_PRODUCTION && !noindex;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages },
    robots: index ? { index: true, follow: true } : { index: false, follow: !noindex },
    openGraph: {
      type: ogType,
      url,
      title,
      description,
      siteName: COMPANY.name,
      locale: locale === "kz" ? "kk_KZ" : "ru_KZ",
      images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: `${COMPANY.name} — ${COMPANY.product}` }],
    },
  };
}
