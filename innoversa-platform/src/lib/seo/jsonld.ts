/**
 * Schema.org JSON-LD builders. Only confirmed, visible data is emitted:
 * no Offer/price/availability, no ratings or reviews (§18).
 */
import type { Article, Manufacturer, Product } from "../catalog/schema";
import { MATERIAL_TYPE_LABELS } from "../catalog/repository";
import type { Locale } from "../i18n";
import { COMPANY, SITE_URL } from "../site";

const abs = (locale: Locale, path: string) => `${SITE_URL}/${locale}${path}`;
export const ORG_ID = `${SITE_URL}/#organization`;

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: COMPANY.name,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.svg`,
    email: COMPANY.email,
    telephone: COMPANY.phone,
    foundingDate: String(COMPANY.foundingYear),
    address: { "@type": "PostalAddress", streetAddress: "Проспект Тауелсиздик, 47а", addressLocality: "Астана", addressCountry: "KZ" },
    contactPoint: [{ "@type": "ContactPoint", telephone: COMPANY.phone, contactType: "sales", areaServed: "KZ", availableLanguage: ["ru"] }],
    // Production: add sameAs links (2GIS, Satu, social) once confirmed by the owner.
  };
}

export function websiteLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: abs(locale, "/"),
    name: `${COMPANY.name} — ${COMPANY.product}`,
    inLanguage: locale === "kz" ? "kk" : "ru",
    publisher: { "@id": ORG_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${abs(locale, "/catalog/")}?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export function webPageLd(locale: Locale, path: string, name: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    url: abs(locale, path),
    name,
    description,
    inLanguage: locale === "kz" ? "kk" : "ru",
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };
}

export function breadcrumbLd(locale: Locale, items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(locale, it.path) })),
  };
}

export function productLd(locale: Locale, p: Product, m: Manufacturer | undefined, categoryName: string) {
  const additionalProperty = [
    ...p.specs.map((s) => ({ "@type": "PropertyValue", name: s.label, value: s.value })),
    ...(p.consumption ? [{ "@type": "PropertyValue", name: "Расход материала", value: p.consumption.raw }] : []),
    ...p.packages.map((pk) => ({ "@type": "PropertyValue", name: "Фасовка", value: pk.label })),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${abs(locale, `/products/${p.slug}/`)}#product`,
    name: p.name,
    description: p.summary,
    url: abs(locale, `/products/${p.slug}/`),
    image: `${SITE_URL}/products/${p.slug}.svg`,
    ...(p.code ? { sku: p.code, mpn: p.code } : {}),
    category: `${categoryName} / ${MATERIAL_TYPE_LABELS[p.materialType]}`,
    ...(m ? { brand: { "@type": "Brand", name: m.name }, manufacturer: { "@type": "Organization", name: m.legalName ?? m.name } } : {}),
    additionalProperty,
    subjectOf: { "@type": "WebPage", url: p.technicalSource.url, name: `Источник технических данных: ${p.technicalSource.title}` },
  };
}

export function itemListLd(locale: Locale, name: string, products: Product[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(locale, `/products/${p.slug}/`), name: p.name })),
  };
}

export function articleLd(locale: Locale, a: Article) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.answer,
    dateModified: a.updatedAt,
    datePublished: a.updatedAt,
    inLanguage: "ru",
    mainEntityOfPage: abs(locale, `/knowledge/${a.slug}/`),
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
  };
}

/** FAQPage only where the Q&A is fully visible on the page. */
export function faqLd(items: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}
