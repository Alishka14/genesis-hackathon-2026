import type { MetadataRoute } from "next";
import { catalog } from "@/lib/catalog/repository";
import { HREFLANG, LOCALES } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

const STATIC = ["/", "/catalog/", "/solutions/", "/industries/", "/manufacturers/", "/calculator/", "/navigator/", "/documentation/", "/knowledge/", "/about/", "/contacts/", "/privacy/"];

/** Only canonical, indexable URLs (no filter/search combinations, no dashboard, no request center). */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths: Array<{ path: string; lastModified?: string; priority: number }> = [
    ...STATIC.map((p) => ({ path: p, priority: p === "/" ? 1 : 0.7 })),
    ...catalog.categories().map((c) => ({ path: `/catalog/${c.slug}/`, priority: 0.8 })),
    ...catalog.products().map((p) => ({ path: `/products/${p.slug}/`, lastModified: p.sourceDate, priority: 0.9 })),
    ...catalog.solutions().map((s) => ({ path: `/solutions/${s.slug}/`, priority: 0.8 })),
    ...catalog.industries().map((s) => ({ path: `/industries/${s.slug}/`, priority: 0.8 })),
    ...catalog.manufacturers().map((m) => ({ path: `/manufacturers/${m.slug}/`, priority: 0.6 })),
    ...catalog.articles().map((a) => ({ path: `/knowledge/${a.slug}/`, lastModified: a.updatedAt, priority: 0.6 })),
  ];
  return paths.map(({ path, lastModified, priority }) => ({
    url: `${SITE_URL}/ru${path}`,
    lastModified,
    priority,
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [HREFLANG[l], `${SITE_URL}/${l}${path}`])) },
  }));
}
