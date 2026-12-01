import { Breadcrumbs, JsonLd, Notice, PageHead, SpecTable } from "@/components/ui/primitives";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";
import { webPageLd } from "@/lib/seo/jsonld";
import { COMPANY } from "@/lib/site";

type P = { params: Promise<{ locale: string }> };
const TITLE = "Контакты INNOVERSA GROUP, Астана";
const DESC = `Телефон ${COMPANY.phone}, e-mail ${COMPANY.email}, адрес: ${COMPANY.address}. Проектные поставки материалов по Казахстану.`;
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  return pageMetadata({ locale: locale as Locale, path: "/contacts/", title: TITLE, description: DESC });
}
export default async function Contacts({ params }: P) {
  const locale = (await params).locale as Locale;
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "Контакты", path: "/contacts/" }]} />
      <PageHead eyebrow="Контакты" title="Контакты" lead="Для проектных запросов удобнее отправить заявку с объёмами и сроками — так менеджер сразу подготовит расчёт." />
      <div className="container-x grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SpecTable rows={[
            { label: "Телефон", value: <a className="mono link" href={`tel:${COMPANY.phoneHref}`}>{COMPANY.phone}</a> },
            { label: "E-mail", value: <a className="link" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> },
            { label: "WhatsApp", value: <WhatsAppLink className="link" label="Написать" /> },
            { label: "Адрес", value: COMPANY.address },
            { label: "График", value: COMPANY.hours },
          ]} />
        </div>
        <div className="lg:col-span-5">
          <Notice>Контактные данные взяты со страницы «Контакты» текущего сайта (innoversagroup.kz) 01.12.2026. Перед публикацией владелец подтверждает актуальность и подключение WhatsApp.</Notice>
        </div>
      </div>
      <JsonLd data={webPageLd(locale, "/contacts/", TITLE, DESC)} />
    </>
  );
}
