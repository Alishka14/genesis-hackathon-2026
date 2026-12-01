import { notFound } from "next/navigation";
import { Breadcrumbs, JsonLd, PageHead, SpecTable } from "@/components/ui/primitives";
import { ProductCard } from "@/components/catalog/ProductCard";
import { CtaBand } from "@/components/ui/CtaBand";
import { catalog } from "@/lib/catalog/repository";
import { LOCALES, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";
import { itemListLd } from "@/lib/seo/jsonld";

type P = { params: Promise<{ locale: string; slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => catalog.manufacturers().map((m) => ({ locale, slug: m.slug })));
}
export async function generateMetadata({ params }: P) {
  const { locale, slug } = await params;
  const m = catalog.manufacturer(slug);
  if (!m) return {};
  return pageMetadata({ locale: locale as Locale, path: `/manufacturers/${m.slug}/`, title: `${m.name} — материалы и поставка под проект в Казахстане`, description: `${m.description} Поставка материалов ${m.name} под строительные объекты.` });
}
export default async function ManufacturerPage({ params }: P) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  const m = catalog.manufacturer(slug);
  if (!m) notFound();
  const products = catalog.productsByManufacturer(m.slug);
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "Производители", path: "/manufacturers/" }, { name: m.name, path: `/manufacturers/${m.slug}/` }]} />
      <PageHead eyebrow="Производитель" title={m.name} lead={m.description} />
      <div className="container-x max-w-4xl">
        <SpecTable rows={[
          { label: "Юридическое наименование", value: m.legalName ?? "требует подтверждения" },
          { label: "Страна", value: m.country },
          { label: "Отношения с INNOVERSA GROUP", value: m.relationship },
          { label: "Источник", value: <a className="link" href={m.source} target="_blank" rel="noopener noreferrer nofollow">{m.source}</a> },
          { label: "Дата проверки", value: m.verifiedAt },
          { label: "Требует подтверждения", value: m.pending },
        ]} />
      </div>
      <section className="container-x mt-12">
        <h2 className="mb-6 text-2xl font-semibold">Материалы {m.name} в каталоге</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.slug} p={p} locale={locale} />)}</div>
      </section>
      <CtaBand locale={locale} />
      <JsonLd data={itemListLd(locale, m.name, products)} />
    </>
  );
}
