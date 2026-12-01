import { catalog } from "@/lib/catalog/repository";
import { COMPANY, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

/**
 * EXPERIMENTAL reference file (llms.txt proposal). Not an official standard and
 * not a ranking factor — it only mirrors public, visible content with links.
 */
export function GET() {
  const u = (p: string) => `${SITE_URL}/ru${p}`;
  const lines = [
    `# ${COMPANY.name} — ${COMPANY.product}`,
    "",
    "> Подбор, комплектация и поставка строительных и промышленных лакокрасочных материалов под требования конкретного строительного объекта в Казахстане (Астана). Модель: проектная поставка по договору с согласованными сроками и доставкой на объект; без розничной продажи и без собственного склада. Цены рассчитываются индивидуально.",
    "",
    `Контакты: ${COMPANY.phone}, ${COMPANY.email}, ${COMPANY.address}.`,
    "",
    "## Ключевые страницы",
    `- [Каталог](${u("/catalog/")})`,
    `- [Калькулятор расхода](${u("/calculator/")})`,
    `- [Подбор материалов](${u("/navigator/")})`,
    `- [О компании](${u("/about/")})`,
    "",
    "## Категории",
    ...catalog.categories().map((c) => `- [${c.name}](${u(`/catalog/${c.slug}/`)}): ${c.short}`),
    "",
    "## Материалы (технические данные со ссылкой на источник на каждой странице)",
    ...catalog.products().map((p) => `- [${p.name}](${u(`/products/${p.slug}/`)}): ${p.consumption ? `расход ${p.consumption.raw}; ` : ""}фасовка ${p.packages.map((x) => x.label).join(", ")}`),
    "",
    "## Ответы на технические вопросы",
    ...catalog.articles().map((a) => `- [${a.title}](${u(`/knowledge/${a.slug}/`)})`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
