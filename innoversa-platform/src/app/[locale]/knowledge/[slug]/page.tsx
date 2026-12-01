import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, JsonLd, Notice } from "@/components/ui/primitives";
import { ProductCard } from "@/components/catalog/ProductCard";
import { CtaBand } from "@/components/ui/CtaBand";
import { catalog } from "@/lib/catalog/repository";
import { href, LOCALES, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";
import { articleLd } from "@/lib/seo/jsonld";

type P = { params: Promise<{ locale: string; slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => catalog.articles().map((a) => ({ locale, slug: a.slug })));
}
export async function generateMetadata({ params }: P) {
  const { locale, slug } = await params;
  const a = catalog.article(slug);
  if (!a) return {};
  return pageMetadata({ locale: locale as Locale, path: `/knowledge/${a.slug}/`, title: a.title, description: a.answer.slice(0, 160).replace(/\s+\S*$/, "") + "…", ogType: "article" });
}
const CTA = {
  calculator: ["/calculator/", "Открыть калькулятор расхода"],
  navigator: ["/navigator/", "Подобрать материалы под объект"],
  consultation: ["/request/?type=consultation", "Получить консультацию специалиста"],
  request: ["/request/", "Отправить проектную заявку"],
} as const;

export default async function ArticlePage({ params }: P) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  const a = catalog.article(slug);
  if (!a) notFound();
  const products = a.relatedProducts.map((s) => catalog.product(s)!);
  const [ctaHref, ctaLabel] = CTA[a.cta];
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "База знаний", path: "/knowledge/" }, { name: a.title, path: `/knowledge/${a.slug}/` }]} />
      <article className="container-x grid gap-10 pt-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="eyebrow eyebrow-accent">Вопрос</p>
          <h1 className="text-h1 mt-4 font-semibold">{a.title}</h1>
          <p className="mono mt-4 text-xs text-steel">Обновлено: <time dateTime={a.updatedAt}>{a.updatedAt}</time></p>
          <section className="mt-8 border-l-4 border-accent bg-white p-6" aria-labelledby="short">
            <h2 id="short" className="eyebrow mb-3">Краткий ответ</h2>
            <p className="text-lg leading-relaxed">{a.answer}</p>
          </section>
          <div className="prose-tech mt-6">
            <h2>Подробное объяснение</h2>
            {a.body.map((b, i) =>
              b.type === "h2" ? <h2 key={i}>{b.text}</h2>
              : b.type === "p" ? <p key={i}>{b.text}</p>
              : b.type === "formula" ? <p key={i} className="mono my-6 overflow-x-auto border border-graphite bg-graphite p-4 text-paper">{b.text}</p>
              : <ul key={i}>{b.items.map((it) => <li key={it}>{it}</li>)}</ul>,
            )}
            <h2>Условия применимости</h2>
            <p>{a.applicability}</p>
          </div>
          <section className="mt-10 border-t border-graphite pt-6 text-sm" aria-labelledby="sources">
            <h2 id="sources" className="eyebrow mb-3">Источники</h2>
            {a.sources.length ? (
              <ul className="space-y-2">
                {a.sources.map((s) => <li key={s.title}>{s.url ? <a className="link" href={s.url} target="_blank" rel="noopener noreferrer nofollow">{s.title}</a> : s.title}</li>)}
              </ul>
            ) : <p className="text-steel">Расчётная методика; внешние источники не требуются.</p>}
          </section>
          <div className="mt-6"><Notice>{a.reviewStatus}</Notice></div>
        </div>
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-6">
            <div className="bg-graphite p-6 text-paper">
              <p className="eyebrow text-steel-2">Следующий шаг</p>
              <Link href={href(locale, ctaHref)} className="btn btn-primary mt-4 w-full">{ctaLabel}</Link>
              <Link href={href(locale, "/request/")} className="btn btn-outline-light mt-3 w-full">Получить КП</Link>
            </div>
          </div>
        </aside>
      </article>
      {products.length > 0 && (
        <section className="container-x mt-16">
          <h2 className="mb-6 border-t border-graphite pt-6 text-2xl font-semibold">Материалы по теме</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.slug} p={p} locale={locale} />)}</div>
        </section>
      )}
      <CtaBand locale={locale} />
      <JsonLd data={articleLd(locale, a)} />
    </>
  );
}
