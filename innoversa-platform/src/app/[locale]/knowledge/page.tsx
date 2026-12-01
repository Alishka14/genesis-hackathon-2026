import Link from "next/link";
import { Breadcrumbs, JsonLd, PageHead } from "@/components/ui/primitives";
import { catalog } from "@/lib/catalog/repository";
import { href, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";
import { webPageLd } from "@/lib/seo/jsonld";

type P = { params: Promise<{ locale: string }> };
const TITLE = "База знаний: расчёт и подбор промышленных покрытий";
const DESC = "Ответы на вопросы строительных организаций: расчёт расхода, огнезащита, грунтовки, документы для поставщика, организация поставки под объект.";
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  return pageMetadata({ locale: locale as Locale, path: "/knowledge/", title: TITLE, description: DESC });
}
export default async function Knowledge({ params }: P) {
  const locale = (await params).locale as Locale;
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "База знаний", path: "/knowledge/" }]} />
      <PageHead eyebrow="Knowledge Base" title={TITLE} lead="Короткий ответ, подробное объяснение, условия применимости, формулы и источники. Материалы — черновики редакции, проверяются владельцем или профильным специалистом." />
      <ul className="container-x grid gap-px border border-line bg-line md:grid-cols-2">
        {catalog.articles().map((a) => (
          <li key={a.slug} className="relative bg-white p-6 hover:bg-paper md:p-8">
            <h2 className="text-xl font-semibold leading-snug"><Link href={href(locale, `/knowledge/${a.slug}/`)} className="after:absolute after:inset-0">{a.title}</Link></h2>
            <p className="mt-3 text-sm leading-relaxed text-graphite/75">{a.answer}</p>
            <p className="mono mt-4 text-xs text-steel">Обновлено {a.updatedAt}</p>
          </li>
        ))}
      </ul>
      <JsonLd data={webPageLd(locale, "/knowledge/", TITLE, DESC)} />
    </>
  );
}
