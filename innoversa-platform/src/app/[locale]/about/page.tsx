import Link from "next/link";
import { Breadcrumbs, JsonLd, Notice, PageHead, SpecTable } from "@/components/ui/primitives";
import { CtaBand } from "@/components/ui/CtaBand";
import { href, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";
import { webPageLd } from "@/lib/seo/jsonld";
import { COMPANY } from "@/lib/site";

type P = { params: Promise<{ locale: string }> };
const TITLE = "О компании INNOVERSA GROUP — проектные поставки ЛКМ";
const DESC = "INNOVERSA GROUP с 2022 года поставляет индустриальные лакокрасочные материалы под строительные объекты: подбор, договор, согласованные сроки, доставка на объект.";
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  return pageMetadata({ locale: locale as Locale, path: "/about/", title: TITLE, description: DESC });
}
export default async function About({ params }: P) {
  const locale = (await params).locale as Locale;
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "О компании", path: "/about/" }]} />
      <PageHead eyebrow="О компании" title="Проектные поставки строительных и промышленных материалов" lead="INNOVERSA GROUP подбирает, комплектует и поставляет материалы под требования конкретного строительного объекта." />
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="prose-tech text-lg lg:col-span-7">
          <p>С 2022 года компания специализируется на оптовых поставках индустриальных лакокрасочных материалов для защиты и отделки поверхностей: огнезащитных покрытий, полимерных материалов, спец-эмалей, растворителей.</p>
          <p>Компания работает по модели проектной поставки: заключает договор с заказчиком, согласовывает сроки и организует доставку материалов на объект. Собственного склада нет — материалы заказываются под конкретный проект.</p>
          <p>По данным действующего сайта, INNOVERSA GROUP — официальный дилер завода промышленной лакокрасочной продукции ООО «ПОЛИТАКС».</p>
          <h2>Как мы работаем</h2>
          <ul>
            <li>Подбор и консультация по системам покрытий, в том числе огнезащитным</li>
            <li>Расчёт количества материалов под объём работ</li>
            <li>Коммерческое предложение и договор с согласованными сроками</li>
            <li>Организация доставки на объект</li>
          </ul>
        </div>
        <div className="lg:col-span-5">
          <SpecTable caption="Сведения о компании (источник: страница «О нас» текущего сайта)" rows={[
            { label: "Название", value: COMPANY.name },
            { label: "Год основания", value: String(COMPANY.foundingYear) },
            { label: "Город", value: COMPANY.city },
            { label: "Направления", value: "Огнезащитные покрытия, полимерные материалы, спец-эмали, растворители, интерьерные и декоративные краски" },
            { label: "Производитель-партнёр", value: "ООО «ПОЛИТАКС» (официальный дилер — по данным компании)" },
          ]} />
          <div className="mt-6"><Notice>Реализованные проекты, сертификаты и отзывы не публикуются в демо: они будут добавлены только после предоставления подтверждающих документов владельцем.</Notice></div>
          <Link href={href(locale, "/contacts/")} className="btn btn-outline mt-6">Контакты</Link>
        </div>
      </div>
      <CtaBand locale={locale} />
      <JsonLd data={webPageLd(locale, "/about/", TITLE, DESC)} />
    </>
  );
}
