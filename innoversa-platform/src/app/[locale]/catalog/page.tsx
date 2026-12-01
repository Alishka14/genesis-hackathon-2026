import Link from "next/link";
import type { Metadata } from "next";
import { Search } from "lucide-react";
import { Breadcrumbs, JsonLd, PageHead } from "@/components/ui/primitives";
import { ProductCard } from "@/components/catalog/ProductCard";
import { TrackOnMount } from "@/components/layout/Tracker";
import { catalog, MATERIAL_TYPE_LABELS, paginate, searchProducts, SURFACE_LABELS, type CatalogFilters } from "@/lib/catalog/repository";
import { href, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";
import { itemListLd } from "@/lib/seo/jsonld";
import { SITE_URL } from "@/lib/site";

type SP = Record<string, string | string[] | undefined>;
type P = { params: Promise<{ locale: string }>; searchParams: Promise<SP> };
const FILTER_KEYS = ["q", "category", "manufacturer", "surface", "task", "type"] as const;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.slice(0, 80) || undefined;

function readFilters(sp: SP): CatalogFilters {
  return Object.fromEntries(FILTER_KEYS.map((k) => [k, one(sp[k])]).filter(([, v]) => v)) as CatalogFilters;
}

const TITLE = "Каталог промышленных ЛКМ и покрытий для строительных объектов";
const DESC = "Огнезащитные, антикоррозионные, полимерные покрытия, грунтовки, лаки и растворители для проектных поставок. Поиск по названию, производителю, назначению и характеристикам.";

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const { locale } = await params;
  const sp = await searchParams;
  const filters = readFilters(sp);
  const page = Number(one(sp.page) ?? 1);
  const filtered = Object.keys(filters).length > 0;
  // Filter/search combinations are noindex and canonicalise to the clean catalog URL,
  // so faceted navigation never produces indexable duplicates. Pagination keeps a self canonical.
  const meta = pageMetadata({ locale: locale as Locale, path: "/catalog/", title: page > 1 && !filtered ? `${TITLE} — страница ${page}` : TITLE, description: DESC, noindex: filtered });
  if (page > 1 && !filtered) meta.alternates = { ...meta.alternates, canonical: `${SITE_URL}/${locale}/catalog/?page=${page}` };
  return meta;
}

export default async function CatalogPage({ params, searchParams }: P) {
  const { locale: l } = await params;
  const locale = l as Locale;
  const sp = await searchParams;
  const filters = readFilters(sp);
  const results = searchProducts(catalog.products(), filters);
  const { items, page, pages } = paginate(results, Number(one(sp.page) ?? 1) || 1);
  const qs = (extra: Record<string, string | number>) => {
    const u = new URLSearchParams({ ...(filters as Record<string, string>), ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, String(v)])) });
    return u.toString() ? `?${u}` : "";
  };
  const select = (name: keyof CatalogFilters, label: string, options: Array<[string, string]>) => (
    <div>
      <label htmlFor={`f-${name}`} className="field-label">
        {label}
      </label>
      <select id={`f-${name}`} name={name} defaultValue={filters[name] ?? ""} className="field">
        <option value="">Все</option>
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "Каталог", path: "/catalog/" }]} />
      {filters.q && <TrackOnMount name="catalog_search" props={{ query: filters.q.slice(0, 80) }} />}
      <PageHead
        eyebrow="Smart Catalog"
        title={TITLE}
        lead={
          <>
            Демонстрационный каталог: {catalog.products().length} позиций с подтверждёнными данными из 141 товара, опубликованного на текущем сайте компании. Цены не публикуются —
            стоимость рассчитывается под объём и требования проекта.
          </>
        }
      />
      <div className="container-x grid gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-3" aria-label="Фильтры каталога">
          <form method="get" action={href(locale, "/catalog/")} className="space-y-5 border border-line bg-white p-5" role="search">
            <div>
              <label htmlFor="f-q" className="field-label">
                Поиск
              </label>
              <div className="relative">
                <input id="f-q" name="q" type="search" defaultValue={filters.q ?? ""} placeholder="99EP, огнезащита, бетон…" className="field pr-10" />
                <Search size={18} className="absolute top-1/2 right-3 -translate-y-1/2 text-steel" aria-hidden="true" />
              </div>
              <p className="field-hint">Название, артикул, производитель, назначение, характеристики.</p>
            </div>
            {select("category", "Категория", catalog.categories().map((c) => [c.slug, c.name]))}
            {select("manufacturer", "Производитель", catalog.manufacturers().map((m) => [m.slug, m.name]))}
            {select("surface", "Тип поверхности", Object.entries(SURFACE_LABELS))}
            {select("task", "Назначение", catalog.industries().map((i) => [i.slug, i.name]))}
            {select("type", "Тип материала", Object.entries(MATERIAL_TYPE_LABELS))}
            <div className="flex gap-2">
              <button type="submit" className="btn btn-dark flex-1">
                Показать
              </button>
              <Link href={href(locale, "/catalog/")} className="btn btn-outline">
                Сброс
              </Link>
            </div>
          </form>
          <nav aria-label="Категории" className="mt-8">
            <p className="eyebrow mb-3">Категории</p>
            <ul className="space-y-2 text-sm">
              {catalog.categories().map((c) => (
                <li key={c.slug}>
                  <Link href={href(locale, `/catalog/${c.slug}/`)} className="link">
                    {c.name}
                  </Link>{" "}
                  <span className="mono text-steel">({catalog.productsInCategory(c.slug).length})</span>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <section className="lg:col-span-9" aria-labelledby="results-title">
          <h2 id="results-title" className="sr-only">Результаты поиска</h2>
          <p className="mono mb-6 text-sm text-steel" data-testid="result-count">
            Найдено: {results.length}
          </p>
          {items.length === 0 ? (
            <div className="border border-line bg-white p-8">
              <h2 className="text-xl font-semibold">Ничего не найдено</h2>
              <p className="mt-2 text-graphite/75">Опишите задачу в заявке — подберём материал, даже если его нет в демо-каталоге.</p>
              <Link href={href(locale, "/request/?type=consultation")} className="btn btn-primary mt-6">
                Получить консультацию
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((p, i) => (
                <ProductCard key={p.slug} p={p} locale={locale} priority={i < 3} />
              ))}
            </div>
          )}
          {pages > 1 && (
            <nav aria-label="Пагинация" className="mt-10 flex flex-wrap gap-2">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={href(locale, `/catalog/${n === 1 ? qs({}) : qs({ page: n })}`)}
                  aria-current={n === page ? "page" : undefined}
                  className={`mono flex h-11 min-w-11 items-center justify-center border px-3 ${n === page ? "border-graphite bg-graphite text-paper" : "border-line bg-white hover:border-graphite"}`}
                >
                  {n}
                </Link>
              ))}
            </nav>
          )}
        </section>
      </div>
      <JsonLd data={itemListLd(locale, TITLE, items)} />
    </>
  );
}
