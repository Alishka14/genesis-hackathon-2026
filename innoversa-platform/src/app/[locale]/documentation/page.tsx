import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Breadcrumbs, Notice, PageHead } from "@/components/ui/primitives";
import { catalog } from "@/lib/catalog/repository";
import { href, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  return pageMetadata({ locale: locale as Locale, path: "/documentation/", title: "Техническая документация на материалы", description: "Реестр технических данных по материалам каталога: нормы расхода, фасовка, условия хранения, источники и даты актуализации. TDS и сертификаты — по запросу." });
}
export default async function Documentation({ params }: P) {
  const locale = (await params).locale as Locale;
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "Техническая документация", path: "/documentation/" }]} />
      <PageHead eyebrow="Документация" title="Техническая документация и источники данных" lead="Для каждого материала указаны опубликованная норма расхода, фасовка, источник и дата актуализации. Технические листы (TDS), сертификаты и технологические карты предоставляются по запросу и будут опубликованы после подтверждения производителем." />
      <div className="container-x">
        <div className="mb-6"><Notice tone="warn">Данные взяты со страниц товаров текущего сайта компании. Перед закупкой сверяйте их с актуальным техническим листом производителя.</Notice></div>
        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="bg-graphite text-left text-paper">
              <tr>
                {["Материал", "Артикул", "Норма расхода", "Фасовка", "Источник", "Дата"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {catalog.products().map((p) => (
                <tr key={p.slug} className="border-t border-line align-top">
                  <td className="px-4 py-3"><Link className="link" href={href(locale, `/products/${p.slug}/`)}>{p.name}</Link></td>
                  <td className="mono px-4 py-3">{p.code ?? "—"}</td>
                  <td className="mono px-4 py-3">{p.consumption?.raw ?? "не опубликована"}</td>
                  <td className="px-4 py-3">{p.packages.map((x) => x.label).join("; ")}</td>
                  <td className="px-4 py-3"><a className="link inline-flex items-center gap-1" href={p.technicalSource.url} target="_blank" rel="noopener noreferrer nofollow">страница товара <ExternalLink size={12} aria-hidden="true" /></a></td>
                  <td className="mono px-4 py-3">{p.sourceDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Link href={href(locale, "/request/?type=consultation")} className="btn btn-primary mt-8">Запросить TDS и сертификаты</Link>
      </div>
    </>
  );
}
