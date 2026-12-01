import Link from "next/link";
import { Breadcrumbs, PageHead } from "@/components/ui/primitives";
import { CtaBand } from "@/components/ui/CtaBand";
import { catalog } from "@/lib/catalog/repository";
import { href, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  return pageMetadata({ locale: locale as Locale, path: "/solutions/", title: "Решения по типам строительных объектов", description: "Комплектация жилых комплексов, складов, промышленных предприятий, коммерческих зданий и металлоконструкций защитными покрытиями под проект." });
}

export default async function Solutions({ params }: P) {
  const locale = (await params).locale as Locale;
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "Решения", path: "/solutions/" }]} />
      <PageHead eyebrow="Решения" title="Решения по типам строительных объектов" lead="Типовые зоны, задачи и исходные данные для подбора материалов на объектах разного назначения." />
      <ul className="container-x grid gap-px border border-line bg-line md:grid-cols-2">
        {catalog.solutions().map((s) => (
          <li key={s.slug} className="relative bg-white p-8 hover:bg-paper">
            <h2 className="text-2xl font-semibold">
              <Link href={href(locale, `/solutions/${s.slug}/`)} className="after:absolute after:inset-0">
                {s.name}
              </Link>
            </h2>
            <p className="mt-3 text-graphite/75">{s.lead}</p>
            <p className="mono mt-4 text-xs text-steel">{catalog.productsForSolution(s.slug).length} материалов в демо-каталоге</p>
          </li>
        ))}
      </ul>
      <CtaBand locale={locale} />
    </>
  );
}
