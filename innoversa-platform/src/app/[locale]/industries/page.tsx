import Link from "next/link";
import { Breadcrumbs, PageHead } from "@/components/ui/primitives";
import { CtaBand } from "@/components/ui/CtaBand";
import { catalog } from "@/lib/catalog/repository";
import { href, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  return pageMetadata({ locale: locale as Locale, path: "/industries/", title: "Отраслевые решения и задачи", description: "Огнезащита металлоконструкций, антикоррозионная защита, защита бетона, промышленные полы, разметка и фасады — материалы под задачу проекта." });
}

export default async function Solutions({ params }: P) {
  const locale = (await params).locale as Locale;
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "Отрасли", path: "/industries/" }]} />
      <PageHead eyebrow="Отрасли и задачи" title="Отраслевые решения и задачи" lead="Материалы, сгруппированные по технической задаче: от огнезащиты до промышленных полов." />
      <ul className="container-x grid gap-px border border-line bg-line md:grid-cols-2">
        {catalog.industries().map((s) => (
          <li key={s.slug} className="relative bg-white p-8 hover:bg-paper">
            <h2 className="text-2xl font-semibold">
              <Link href={href(locale, `/industries/${s.slug}/`)} className="after:absolute after:inset-0">
                {s.name}
              </Link>
            </h2>
            <p className="mt-3 text-graphite/75">{s.lead}</p>
            <p className="mono mt-4 text-xs text-steel">{catalog.productsForIndustry(s.slug).length} материалов в демо-каталоге</p>
          </li>
        ))}
      </ul>
      <CtaBand locale={locale} />
    </>
  );
}
