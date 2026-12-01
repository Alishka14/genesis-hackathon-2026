import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, JsonLd, Notice, PageHead } from "@/components/ui/primitives";
import { ProductCard } from "@/components/catalog/ProductCard";
import { TrackOnMount } from "@/components/layout/Tracker";
import { CtaBand } from "@/components/ui/CtaBand";
import { catalog } from "@/lib/catalog/repository";
import { href, LOCALES, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";
import { itemListLd } from "@/lib/seo/jsonld";

type P = { params: Promise<{ locale: string; category: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => catalog.categories().map((c) => ({ locale, category: c.slug })));
}

export async function generateMetadata({ params }: P) {
  const { locale, category } = await params;
  const c = catalog.category(category);
  if (!c) return {};
  return pageMetadata({ locale: locale as Locale, path: `/catalog/${c.slug}/`, title: `${c.name} — поставка под строительный объект`, description: `${c.short} Подбор, расчёт расхода и коммерческое предложение под проект. INNOVERSA GROUP, Астана.` });
}

export default async function CategoryPage({ params }: P) {
  const { locale: l, category } = await params;
  const locale = l as Locale;
  const c = catalog.category(category);
  if (!c) notFound();
  const products = catalog.productsInCategory(c.slug);
  const industries = catalog.industries().filter((i) => i.categories.includes(c.slug));
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "Каталог", path: "/catalog/" }, { name: c.name, path: `/catalog/${c.slug}/` }]} />
      <TrackOnMount name="category_view" props={{ category: c.slug }} />
      <PageHead eyebrow="Категория" title={c.name} lead={c.description}>
        <div className="flex flex-wrap gap-3">
          <Link href={href(locale, "/calculator/")} className="btn btn-dark">
            Рассчитать расход
          </Link>
          <Link href={href(locale, "/request/")} className="btn btn-primary">
            Получить коммерческое предложение
          </Link>
        </div>
      </PageHead>
      <div className="container-x">
        {c.slug === "ognezaschitnye-pokrytiya" && (
          <div className="mb-8">
            <Notice tone="warn" title="Расчёт огнезащиты">
              Толщина огнезащитного покрытия определяется проектом огнезащиты по требуемому пределу огнестойкости и приведённой толщине металла. Платформа даёт предварительную оценку
              количества материала, но не подтверждает соответствие требованиям пожарной безопасности.
            </Notice>
          </div>
        )}
        <h2 className="sr-only">Товары категории</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.slug} p={p} locale={locale} priority={i < 4} />
          ))}
        </div>
        {industries.length > 0 && (
          <section className="mt-16 border-t border-graphite pt-6">
            <h2 className="text-2xl font-semibold">Задачи, для которых применяется категория</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {industries.map((i) => (
                <li key={i.slug}>
                  <Link href={href(locale, `/industries/${i.slug}/`)} className="btn btn-outline btn-sm">
                    {i.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <p className="mono mt-10 text-xs text-steel">Источник группы на текущем сайте: {c.sourceGroup}. Классификация по категориям — редакционная, для навигации по задачам.</p>
      </div>
      <CtaBand locale={locale} />
      <JsonLd data={itemListLd(locale, c.name, products)} />
    </>
  );
}
