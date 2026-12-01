import Link from "next/link";
import { Breadcrumbs, Notice, PageHead } from "@/components/ui/primitives";
import { catalog } from "@/lib/catalog/repository";
import { href, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  return pageMetadata({ locale: locale as Locale, path: "/manufacturers/", title: "Производители промышленных покрытий", description: "Производители материалов в каталоге INNOVERSA GROUP: ПОЛИТАКС (официальный дилер по данным компании) и Protherm." });
}
export default async function Manufacturers({ params }: P) {
  const locale = (await params).locale as Locale;
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "Производители", path: "/manufacturers/" }]} />
      <PageHead eyebrow="Производители" title="Производители материалов" lead="Показаны только производители, товары которых опубликованы на текущем сайте компании. Список расширяется после подтверждения дистрибьюторских договоров." />
      <ul className="container-x grid gap-px border border-line bg-line md:grid-cols-2">
        {catalog.manufacturers().map((m) => (
          <li key={m.slug} className="relative bg-white p-8 hover:bg-paper">
            <h2 className="text-3xl font-semibold"><Link href={href(locale, `/manufacturers/${m.slug}/`)} className="after:absolute after:inset-0">{m.name}</Link></h2>
            <p className="mt-3 text-graphite/75">{m.description}</p>
            <p className="mono mt-4 text-xs text-steel">{catalog.productsByManufacturer(m.slug).length} поз. в демо-каталоге</p>
          </li>
        ))}
      </ul>
      <div className="container-x mt-8">
        <Notice>На главной странице текущего сайта также упоминаются бренды QORGAU KZ, AVANGARD, КЕДР KZ и MONOPOL, однако их товары в каталоге не опубликованы. Они будут добавлены после подтверждения владельцем.</Notice>
      </div>
    </>
  );
}
