import { Breadcrumbs, Notice, PageHead } from "@/components/ui/primitives";
import { SpecAssistant } from "@/components/spec/SpecAssistant";
import { catalog } from "@/lib/catalog/repository";
import { type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  return pageMetadata({
    locale: locale as Locale,
    path: "/specification-assistant/",
    title: "Анализ спецификации проекта — демонстрация",
    description: "Демонстрация помощника по обработке спецификаций: извлечение позиций и количеств, сопоставление с каталогом и формирование черновика заявки.",
    noindex: true,
  });
}

export default async function SpecPage({ params }: P) {
  const locale = (await params).locale as Locale;
  const products = catalog.products().map((p) => ({ slug: p.slug, name: p.name, code: p.code, tasks: p.tasks, materialType: p.materialType }));
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "Анализ спецификации", path: "/specification-assistant/" }]} />
      <PageHead
        eyebrow="AI Specification Assistant · демо"
        title="Помощник по обработке спецификаций"
        lead="Извлечение наименований, количеств и единиц, сопоставление с каталогом, поиск кандидатов-аналогов и выявление недостающих данных."
      />
      <div className="container-x">
        <div className="mb-6">
          <Notice tone="demo" title="Симуляция">
            Это заранее подготовленный сценарий на правилах сопоставления, а не ИИ-модель. Платная ИИ-интеграция разрабатывается только после согласования бюджета. Любая замена
            технически значимого материала подтверждается специалистом.
          </Notice>
        </div>
        <SpecAssistant locale={locale} products={products} />
      </div>
    </>
  );
}
