import { Suspense } from "react";
import Link from "next/link";
import { Breadcrumbs, JsonLd, Notice, PageHead } from "@/components/ui/primitives";
import { CalculatorApp } from "@/components/calculator/CalculatorApp";
import { CalculatorFromQuery } from "@/components/calculator/CalculatorFromQuery";
import { clientCategories, clientProducts } from "@/lib/catalog/client-data";
import { href, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";
import { webPageLd } from "@/lib/seo/jsonld";

type P = { params: Promise<{ locale: string }> };
const TITLE = "Калькулятор расхода ЛКМ и защитных покрытий";
const DESC = "Рассчитайте расход грунтовок, эмалей, наливных полов и огнезащитных составов: теоретический расход, запас и количество упаковок. Результат переносится в проектную заявку.";
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  return pageMetadata({ locale: locale as Locale, path: "/calculator/", title: TITLE, description: DESC });
}

export default async function CalculatorPage({ params }: P) {
  const locale = (await params).locale as Locale;
  const props = { locale, products: clientProducts(), categories: clientCategories() };
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "Калькулятор", path: "/calculator/" }]} />
      <PageHead
        eyebrow="Smart Material Calculator"
        title={TITLE}
        lead="Нормы расхода подставляются из данных товара с указанием источника. Если норма неизвестна — введите её вручную или запросите консультацию."
      />
      <div className="container-x">
        <Suspense fallback={<CalculatorApp {...props} />}>
          <CalculatorFromQuery {...props} />
        </Suspense>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Notice title="Норма на слой">Расход = площадь × расход на м² × количество слоёв × коэффициент запаса.</Notice>
          <Notice title="Норма на толщину или систему">Если производитель указывает расход на толщину покрытия или на всю систему, количество слоёв повторно не умножается.</Notice>
          <Notice title="Килограммы и литры">Масса не пересчитывается в объём без подтверждённой плотности. Упаковки округляются вверх.</Notice>
        </div>
        <p className="mt-8 text-sm text-steel">
          Подробнее: <Link className="link" href={href(locale, "/knowledge/kak-rasschitat-rashod-antikorrozionnoj-kraski/")}>как рассчитать расход краски</Link> ·{" "}
          <Link className="link" href={href(locale, "/knowledge/parametry-dlya-rascheta-ognezaschity/")}>параметры для расчёта огнезащиты</Link>
        </p>
      </div>
      <JsonLd data={webPageLd(locale, "/calculator/", TITLE, DESC)} />
    </>
  );
}
