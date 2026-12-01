import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, JsonLd, Notice, PageHead } from "@/components/ui/primitives";
import { ProductCard } from "@/components/catalog/ProductCard";
import { CtaBand } from "@/components/ui/CtaBand";
import { catalog } from "@/lib/catalog/repository";
import { href, LOCALES, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";
import { itemListLd, webPageLd } from "@/lib/seo/jsonld";

type P = { params: Promise<{ locale: string; slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => catalog.solutions().map((s) => ({ locale, slug: s.slug })));
}
export async function generateMetadata({ params }: P) {
  const { locale, slug } = await params;
  const s = catalog.solution(slug);
  if (!s) return {};
  return pageMetadata({ locale: locale as Locale, path: `/solutions/${s.slug}/`, title: `Материалы для объекта «${s.name}» — комплектация под проект`, description: s.lead });
}

export default async function SolutionPage({ params }: P) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  const s = catalog.solution(slug);
  if (!s) notFound();
  const products = catalog.productsForSolution(s.slug);
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "Решения", path: "/solutions/" }, { name: s.name, path: `/solutions/${s.slug}/` }]} />
      <PageHead eyebrow="Решение по типу объекта" title={`${s.name}: комплектация материалами`} lead={s.lead}>
        <div className="flex flex-wrap gap-3">
          <Link href={href(locale, `/navigator/?object=${s.slug}`)} className="btn btn-dark">
            Подобрать материалы для объекта
          </Link>
          <Link href={href(locale, "/request/")} className="btn btn-primary">
            Обсудить проект
          </Link>
        </div>
      </PageHead>
      <div className="container-x grid gap-10 lg:grid-cols-3">
        <section className="border-t border-graphite pt-6">
          <h2 className="eyebrow mb-4">Типовые зоны</h2>
          <ul className="space-y-3">{s.typicalZones.map((z) => <li key={z} className="border-b border-line pb-3">{z}</li>)}</ul>
        </section>
        <section className="border-t border-graphite pt-6">
          <h2 className="eyebrow mb-4">Задачи</h2>
          <ul className="space-y-3">
            {s.tasks.map((t) => (
              <li key={t} className="border-b border-line pb-3">
                <Link className="link" href={href(locale, `/industries/${t}/`)}>{catalog.industry(t)?.name}</Link>
              </li>
            ))}
          </ul>
        </section>
        <section className="border-t border-graphite pt-6">
          <h2 className="eyebrow mb-4">Что подготовить для расчёта</h2>
          <ul className="space-y-3">{s.inputs.map((z) => <li key={z} className="border-b border-line pb-3">{z}</li>)}</ul>
        </section>
      </div>
      <section className="container-x mt-16">
        <h2 className="mb-6 text-2xl font-semibold">Материалы, применимые на объектах этого типа</h2>
        <div className="mb-6">
          <Notice>Список составлен по назначению материалов из описаний товаров. Конкретная система покрытия подтверждается проектом и техническими листами производителя.</Notice>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => <ProductCard key={p.slug} p={p} locale={locale} />)}
        </div>
      </section>
      <CtaBand locale={locale} />
      <JsonLd data={[webPageLd(locale, `/solutions/${s.slug}/`, s.name, s.lead), itemListLd(locale, s.name, products)]} />
    </>
  );
}
