import { Suspense } from "react";
import { Breadcrumbs, PageHead } from "@/components/ui/primitives";
import { NavigatorApp } from "@/components/navigator/NavigatorApp";
import { clientCategories, clientProducts } from "@/lib/catalog/client-data";
import { type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  return pageMetadata({
    locale: locale as Locale,
    path: "/navigator/",
    title: "Подбор материалов под строительный объект",
    description: "Пошаговый навигатор: тип объекта, задача, поверхность и условия → категории материалов, расчёт расхода и проектная заявка.",
  });
}

export default async function NavigatorPage({ params }: P) {
  const locale = (await params).locale as Locale;
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "Подбор материалов", path: "/navigator/" }]} />
      <PageHead
        eyebrow="Project Material Navigator"
        title="Подбор материалов под проект"
        lead="Шесть шагов от типа объекта до проектной заявки. При недостатке технических данных навигатор не рекомендует материал, а направляет к специалисту."
      />
      <div className="container-x">
        <Suspense>
          <NavigatorApp locale={locale} products={clientProducts()} categories={clientCategories()} />
        </Suspense>
      </div>
    </>
  );
}
