import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, FileText } from "lucide-react";
import { Badge, Breadcrumbs, JsonLd, Notice, SpecTable } from "@/components/ui/primitives";
import { ProductActions } from "@/components/catalog/ProductActions";
import { ProductCard } from "@/components/catalog/ProductCard";
import { TrackOnMount } from "@/components/layout/Tracker";
import { CtaBand } from "@/components/ui/CtaBand";
import { catalog, MATERIAL_TYPE_LABELS, SURFACE_LABELS } from "@/lib/catalog/repository";
import { FIRE_PROTECTION_DISCLAIMER } from "@/lib/calculator";
import { href, LOCALES, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";
import { productLd } from "@/lib/seo/jsonld";
import { PRICE_NOTE } from "@/lib/site";

type P = { params: Promise<{ locale: string; slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => catalog.products().map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: P) {
  const { locale, slug } = await params;
  const p = catalog.product(slug);
  if (!p) return {};
  const m = catalog.manufacturer(p.manufacturer);
  const short = p.code ?? p.name;
  return pageMetadata({
    locale: locale as Locale,
    path: `/products/${p.slug}/`,
    title: `${p.name}${p.code && !p.name.includes(p.code) ? ` (${p.code})` : ""} — поставка под проект`,
    description: `${short}: ${p.summary.slice(0, 120).replace(/\s+\S*$/, "")}… ${p.consumption ? `Расход ${p.consumption.raw}. ` : ""}${m?.name ?? ""}. Расчёт расхода и КП.`.slice(0, 300),
  });
}

const fmtDate = (d: string) => new Date(d).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });

export default async function ProductPage({ params }: P) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  const p = catalog.product(slug);
  if (!p) notFound();
  const m = catalog.manufacturer(p.manufacturer);
  const cat = catalog.category(p.category)!;
  const related = catalog.related(p);
  const articles = catalog.articlesForProduct(p.slug);
  const isFire = p.materialType === "fire-retardant";

  return (
    <>
      <Breadcrumbs
        locale={locale}
        items={[
          { name: "Каталог", path: "/catalog/" },
          { name: cat.name, path: `/catalog/${cat.slug}/` },
          { name: p.code ?? p.name, path: `/products/${p.slug}/` },
        ]}
      />
      <TrackOnMount name="product_view" props={{ productSlug: p.slug }} />
      <article className="container-x pt-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-5">
            <Image src={`/products/${p.slug}.svg`} alt={`Схематичное изображение упаковки: ${p.name}`} width={800} height={600} unoptimized className="w-full border border-line" />
            <p className="mt-2 text-xs text-steel">Схематичное изображение. Фотографии упаковки предоставляются после подтверждения владельцем.</p>
          </div>
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="flex flex-wrap gap-2">
              <Badge tone="dark">{cat.name}</Badge>
              <Badge>{MATERIAL_TYPE_LABELS[p.materialType]}</Badge>
              <Badge tone="ok">Данные из источника</Badge>
            </div>
            <h1 className="mt-5 text-[clamp(1.75rem,3vw,2.625rem)] leading-[1.1] font-semibold tracking-[-0.02em]">{p.name}</h1>
            <dl className="mono mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
              <dt className="text-steel">Производитель</dt>
              <dd>
                {m ? (
                  <Link className="link" href={href(locale, `/manufacturers/${m.slug}/`)}>
                    {m.name}
                  </Link>
                ) : (
                  "—"
                )}
              </dd>
              <dt className="text-steel">Артикул</dt>
              <dd>{p.code ?? "не указан в источнике"}</dd>
              <dt className="text-steel">Категория</dt>
              <dd>
                <Link className="link" href={href(locale, `/catalog/${cat.slug}/`)}>
                  {cat.name}
                </Link>
              </dd>
            </dl>
            <p className="mt-6 text-lg leading-relaxed">{p.summary}</p>
            <div className="mt-6 border-l-4 border-accent bg-white p-4">
              <p className="font-semibold">{PRICE_NOTE}</p>
              <p className="mt-1 text-sm text-graphite/75">Цены и складские остатки на платформе не публикуются: поставка формируется под объект и сроки.</p>
            </div>
            <div className="mt-6">
              <ProductActions locale={locale} slug={p.slug} name={p.name} />
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-8">
            <section aria-labelledby="purpose">
              <h2 id="purpose" className="text-2xl font-semibold">
                Назначение и область применения
              </h2>
              <div className="prose-tech">
                <ul>
                  {p.purpose.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
              <SpecTable
                rows={[
                  { label: "Тип поверхности", value: p.surfaces.map((s) => SURFACE_LABELS[s]).join(", ") || "—" },
                  { label: "Условия применения", value: p.usage },
                  { label: "Область применения", value: p.applicationAreas.join("; ") },
                ]}
              />
            </section>

            <section aria-labelledby="specs">
              <h2 id="specs" className="mb-4 text-2xl font-semibold">
                Технические характеристики
              </h2>
              <SpecTable rows={[...p.specs, { label: "Компоненты", value: p.components }]} />
            </section>

            <section aria-labelledby="consumption">
              <h2 id="consumption" className="mb-4 text-2xl font-semibold">
                Нормы расхода и расчёт
              </h2>
              <SpecTable
                rows={[
                  { label: "Норма расхода (источник)", value: <span className="mono">{p.consumption?.raw ?? "не опубликована в источнике"}</span> },
                  { label: "Единица измерения", value: p.consumption ? (p.consumption.unit === "kg" ? "кг/м²" : "л/м²") : p.packages[0]?.unit === "l" ? "литры" : "кг" },
                  {
                    label: "База нормы",
                    value: p.consumption
                      ? { per_layer: "на один слой", per_thickness: `на толщину ${String(p.consumption.referenceThicknessMm).replace(".", ",")} мм`, system_total: "на систему покрытия" }[p.consumption.basis]
                      : "—",
                  },
                  { label: "Плотность", value: p.density ? `${p.density} кг/л` : "не подтверждена — пересчёт кг↔л не выполняется" },
                  { label: "Метод расчёта", value: p.calculationMethod },
                  ...(p.consumption?.note ? [{ label: "Примечание", value: p.consumption.note }] : []),
                ]}
              />
              {isFire && (
                <div className="mt-4">
                  <Notice tone="warn" title="Огнезащита">
                    {FIRE_PROTECTION_DISCLAIMER}
                  </Notice>
                </div>
              )}
              <Link href={href(locale, `/calculator/?product=${p.slug}`)} className="btn btn-dark mt-6">
                Открыть калькулятор с этим материалом
              </Link>
            </section>

            <section aria-labelledby="packaging">
              <h2 id="packaging" className="mb-4 text-2xl font-semibold">
                Фасовка и хранение
              </h2>
              <SpecTable
                rows={[
                  { label: "Фасовка", value: p.packages.map((x) => x.label).join("; ") },
                  { label: "Условия хранения", value: p.storage },
                ]}
              />
            </section>

            <section aria-labelledby="docs">
              <h2 id="docs" className="mb-4 text-2xl font-semibold">
                Техническая документация
              </h2>
              {p.documents.length ? (
                <ul>
                  {p.documents.map((d) => (
                    <li key={d.url}>
                      <a className="link" href={d.url}>
                        {d.title}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col gap-4 border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex gap-3">
                    <FileText className="shrink-0 text-steel" aria-hidden="true" />
                    <p className="text-sm">Технический лист (TDS), сертификаты и технологическая карта предоставляются по запросу. Файлы будут опубликованы после подтверждения производителем/владельцем.</p>
                  </div>
                  <Link href={href(locale, `/request/?type=consultation&product=${p.slug}&from=product`)} className="btn btn-outline btn-sm shrink-0">
                    Запросить TDS
                  </Link>
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-8 lg:col-span-4">
            <div className="border border-line bg-white p-6">
              <h2 className="eyebrow mb-4">Подходящие типы объектов</h2>
              <ul className="space-y-2 text-sm">
                {p.objectTypes.map((o) => (
                  <li key={o}>
                    <Link className="link" href={href(locale, `/solutions/${o}/`)}>
                      {catalog.solution(o)?.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-steel">Сопоставление редакционное; применимость подтверждается проектом.</p>
              <h2 className="eyebrow mt-6 mb-4">Задачи</h2>
              <ul className="space-y-2 text-sm">
                {p.tasks.map((t) => (
                  <li key={t}>
                    <Link className="link" href={href(locale, `/industries/${t}/`)}>
                      {catalog.industry(t)?.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border border-line bg-white p-6 text-sm" data-testid="data-source">
              <h2 className="eyebrow mb-4">Источник технических данных</h2>
              <p>
                <a className="link inline-flex items-center gap-1" href={p.technicalSource.url} target="_blank" rel="noopener noreferrer nofollow">
                  {p.technicalSource.title} <ExternalLink size={13} aria-hidden="true" />
                </a>
              </p>
              <p className="mt-2 text-steel">{p.technicalSource.publisher}</p>
              <p className="mt-2">
                Дата актуализации: <time dateTime={p.sourceDate}>{fmtDate(p.sourceDate)}</time>
              </p>
              {p.sourceNotes.length > 0 && (
                <div className="mt-4 border-l-2 border-accent pl-3 text-xs text-graphite/80">
                  {p.sourceNotes.map((n) => (
                    <p key={n}>{n}</p>
                  ))}
                </div>
              )}
              <p className="mt-4 text-xs text-steel">Перед закупкой данные сверяются с техническим листом производителя.</p>
            </div>
            {articles.length > 0 && (
              <div className="border border-line bg-white p-6">
                <h2 className="eyebrow mb-4">Ответы на вопросы</h2>
                <ul className="space-y-3 text-sm">
                  {articles.map((a) => (
                    <li key={a.slug}>
                      <Link className="link" href={href(locale, `/knowledge/${a.slug}/`)}>
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-20" aria-labelledby="related">
            <h2 id="related" className="mb-8 border-t border-graphite pt-6 text-2xl font-semibold">
              Похожие и сопутствующие материалы
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((r) => (
                <ProductCard key={r.slug} p={r} locale={locale} />
              ))}
            </div>
          </section>
        )}
      </article>
      <CtaBand locale={locale} />
      <JsonLd data={productLd(locale, p, m, cat.name)} />
    </>
  );
}
