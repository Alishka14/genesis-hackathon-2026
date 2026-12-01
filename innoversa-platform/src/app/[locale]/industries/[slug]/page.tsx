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
  return LOCALES.flatMap((locale) => catalog.industries().map((s) => ({ locale, slug: s.slug })));
}
export async function generateMetadata({ params }: P) {
  const { locale, slug } = await params;
  const s = catalog.industry(slug);
  if (!s) return {};
  return pageMetadata({ locale: locale as Locale, path: `/industries/${s.slug}/`, title: `${s.name} — материалы и поставка под проект`, description: s.lead });
}

export default async function IndustryPage({ params }: P) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  const s = catalog.industry(slug);
  if (!s) notFound();
  const products = catalog.productsForIndustry(s.slug);
  const objects = catalog.solutions().filter((o) => o.tasks.includes(s.slug));
  const articles = catalog.articles().filter((a) => a.relatedProducts.some((r) => products.some((p) => p.slug === r)));
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "Отрасли", path: "/industries/" }, { name: s.name, path: `/industries/${s.slug}/` }]} />
      <PageHead eyebrow="Задача" title={s.name} lead={s.lead}>
        <div className="flex flex-wrap gap-3">
          <Link href={href(locale, `/navigator/?task=${s.slug}`)} className="btn btn-dark">Подобрать материалы</Link>
          <Link href={href(locale, "/calculator/")} className="btn btn-outline">Рассчитать расход</Link>
          <Link href={href(locale, "/request/")} className="btn btn-primary">Получить КП</Link>
        </div>
      </PageHead>
      <div className="container-x">
        <Notice tone="warn" title="Ограничения">{s.caution}</Notice>
        <div className="mt-10 grid gap-10 md:grid-cols-2">
          <section className="border-t border-graphite pt-6">
            <h2 className="eyebrow mb-4">Категории материалов</h2>
            <ul className="space-y-3">
              {s.categories.map((c) => (
                <li key={c} className="border-b border-line pb-3"><Link className="link" href={href(locale, `/catalog/${c}/`)}>{catalog.category(c)?.name}</Link></li>
              ))}
            </ul>
          </section>
          <section className="border-t border-graphite pt-6">
            <h2 className="eyebrow mb-4">Типы объектов</h2>
            <ul className="space-y-3">
              {objects.map((o) => (
                <li key={o.slug} className="border-b border-line pb-3"><Link className="link" href={href(locale, `/solutions/${o.slug}/`)}>{o.name}</Link></li>
              ))}
            </ul>
          </section>
        </div>
        <h2 className="mt-16 mb-6 text-2xl font-semibold">Материалы для задачи</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => <ProductCard key={p.slug} p={p} locale={locale} />)}
        </div>
        {articles.length > 0 && (
          <section className="mt-16 border-t border-graphite pt-6">
            <h2 className="text-2xl font-semibold">Технические вопросы по теме</h2>
            <ul className="mt-6 grid gap-3 md:grid-cols-2">
              {articles.map((a) => <li key={a.slug}><Link className="link" href={href(locale, `/knowledge/${a.slug}/`)}>{a.title}</Link></li>)}
            </ul>
          </section>
        )}
      </div>
      <CtaBand locale={locale} />
      <JsonLd data={[webPageLd(locale, `/industries/${s.slug}/`, s.name, s.lead), itemListLd(locale, s.name, products)]} />
    </>
  );
}
