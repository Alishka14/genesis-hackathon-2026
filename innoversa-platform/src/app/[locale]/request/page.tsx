import { Suspense } from "react";
import { Mail, Phone } from "lucide-react";
import { Breadcrumbs, Notice, PageHead } from "@/components/ui/primitives";
import { RequestForm } from "@/components/forms/RequestForm";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { clientProducts } from "@/lib/catalog/client-data";
import { type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";
import { COMPANY } from "@/lib/site";

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  return pageMetadata({
    locale: locale as Locale,
    path: "/request/",
    title: "Запрос коммерческого предложения на материалы для объекта",
    description: "Центр проектных заявок: материалы, расчёты расхода, спецификация проекта и сроки поставки в одной заявке. Ответ с коммерческим предложением под объём.",
  });
}

export default async function RequestPage({ params }: P) {
  const locale = (await params).locale as Locale;
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "Проектная заявка", path: "/request/" }]} />
      <PageHead
        eyebrow="Project Request Center"
        title="Запрос коммерческого предложения"
        lead="Соберите материалы, расчёты и спецификацию в одну проектную заявку. Обязательны только имя, телефон и согласие на обработку данных."
      />
      <div className="container-x grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Suspense>
            <RequestForm locale={locale} products={clientProducts()} />
          </Suspense>
        </div>
        <aside className="space-y-6 lg:col-span-4">
          <Notice tone="demo" title="Демонстрационная версия">
            Не отправляйте реальные персональные данные и документы. Заявка сохраняется локально на демо-сервере и видна в демо-панели владельца.
          </Notice>
          <div className="border border-line bg-white p-6">
            <h2 className="eyebrow mb-4">Что будет дальше</h2>
            <ol className="space-y-3 text-sm">
              <li>1. Менеджер уточнит объект, объёмы и сроки.</li>
              <li>2. Подбор материалов и проверка расчёта.</li>
              <li>3. Коммерческое предложение под объём и сроки.</li>
              <li>4. Договор и график поставки на объект.</li>
            </ol>
          </div>
          <div className="border border-line bg-white p-6 text-sm">
            <h2 className="eyebrow mb-4">Связаться напрямую</h2>
            <p className="flex gap-2"><Phone size={16} aria-hidden="true" /> <a className="mono link" href={`tel:${COMPANY.phoneHref}`}>{COMPANY.phone}</a></p>
            <p className="mt-2 flex gap-2"><Mail size={16} aria-hidden="true" /> <a className="link" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></p>
            <p className="mt-2 pl-6"><WhatsAppLink className="link" /></p>
          </div>
        </aside>
      </div>
    </>
  );
}
