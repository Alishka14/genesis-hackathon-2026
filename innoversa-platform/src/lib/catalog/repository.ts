/**
 * Local repository layer for the demo. All catalog content lives in JSON under
 * src/content and is validated with Zod at load time, so adding products,
 * categories or articles never requires changing application code.
 * In production this module is replaced by a Prisma/PostgreSQL implementation
 * with the same function signatures.
 */
import { z } from "zod";
import productsJson from "@/content/catalog/products.json";
import categoriesJson from "@/content/catalog/categories.json";
import manufacturersJson from "@/content/catalog/manufacturers.json";
import solutionsJson from "@/content/catalog/solutions.json";
import industriesJson from "@/content/catalog/industries.json";
import articlesJson from "@/content/knowledge/articles.json";
import faqJson from "@/content/knowledge/faq.json";
import {
  articleSchema,
  categorySchema,
  faqSchema,
  industrySchema,
  manufacturerSchema,
  productSchema,
  solutionSchema,
  type Product,
  type Surface,
  type MaterialType,
} from "./schema";

const products = z.array(productSchema).parse(productsJson);
const categories = z.array(categorySchema).parse(categoriesJson);
const manufacturers = z.array(manufacturerSchema).parse(manufacturersJson);
const solutions = z.array(solutionSchema).parse(solutionsJson);
const industries = z.array(industrySchema).parse(industriesJson);
const articles = z.array(articleSchema).parse(articlesJson);
const faq = faqSchema.parse(faqJson);

// Referential integrity: fail fast at build time if content links are broken.
for (const p of products) {
  if (!categories.some((c) => c.slug === p.category)) throw new Error(`Unknown category ${p.category} in ${p.slug}`);
  if (!manufacturers.some((m) => m.slug === p.manufacturer)) throw new Error(`Unknown manufacturer in ${p.slug}`);
  for (const r of p.related) if (!products.some((x) => x.slug === r)) throw new Error(`Unknown related ${r} in ${p.slug}`);
  for (const o of p.objectTypes) if (!solutions.some((s) => s.slug === o)) throw new Error(`Unknown object type ${o} in ${p.slug}`);
  for (const t of p.tasks) if (!industries.some((s) => s.slug === t)) throw new Error(`Unknown task ${t} in ${p.slug}`);
}
for (const a of articles)
  for (const r of a.relatedProducts) if (!products.some((x) => x.slug === r)) throw new Error(`Unknown product ${r} in article ${a.slug}`);

export const SURFACE_LABELS: Record<Surface, string> = {
  metal: "Металл",
  concrete: "Бетон",
  asphalt: "Асфальт",
  wood: "Дерево",
  facade: "Фасад / штукатурка",
};

export const MATERIAL_TYPE_LABELS: Record<MaterialType, string> = {
  "fire-retardant": "Огнезащитный состав",
  primer: "Грунтовка",
  enamel: "Эмаль",
  paint: "Краска",
  lacquer: "Лак",
  floor: "Наливной пол",
  impregnation: "Пропитка",
  solvent: "Растворитель",
};

export const catalog = {
  products: () => products,
  product: (slug: string) => products.find((p) => p.slug === slug),
  categories: () => categories,
  category: (slug: string) => categories.find((c) => c.slug === slug),
  productsInCategory: (slug: string) => products.filter((p) => p.category === slug),
  manufacturers: () => manufacturers,
  manufacturer: (slug: string) => manufacturers.find((m) => m.slug === slug),
  productsByManufacturer: (slug: string) => products.filter((p) => p.manufacturer === slug),
  solutions: () => solutions,
  solution: (slug: string) => solutions.find((s) => s.slug === slug),
  productsForSolution: (slug: string) => products.filter((p) => p.objectTypes.includes(slug)),
  industries: () => industries,
  industry: (slug: string) => industries.find((s) => s.slug === slug),
  productsForIndustry: (slug: string) => products.filter((p) => p.tasks.includes(slug)),
  articles: () => articles,
  article: (slug: string) => articles.find((a) => a.slug === slug),
  articlesForProduct: (slug: string) => articles.filter((a) => a.relatedProducts.includes(slug)),
  faq: () => faq,
  related: (p: Product) => p.related.map((s) => products.find((x) => x.slug === s)!).filter(Boolean),
};

export type CatalogFilters = {
  q?: string;
  category?: string;
  manufacturer?: string;
  surface?: string;
  task?: string;
  type?: string;
};

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/ё/g, "е")
    // Latin/Cyrillic look-alikes in product codes (EP/ЕР, C/С, K/К...) are unified.
    .replace(/[еe]/g, "e")
    .replace(/[рp]/g, "p")
    .replace(/[сc]/g, "c")
    .replace(/[кk]/g, "k")
    .replace(/[аa]/g, "a")
    .replace(/[оo]/g, "o")
    .replace(/[хx]/g, "x")
    .replace(/[тt]/g, "t")
    .replace(/[мm]/g, "m")
    .replace(/[нh]/g, "h")
    .replace(/[вb]/g, "b")
    .replace(/[^\p{L}\p{N}/]+/gu, " ")
    .trim();

/** Full-text search across name, code, manufacturer, purpose and confirmed specs. */
export function searchProducts(list: Product[], filters: CatalogFilters): Product[] {
  const terms = filters.q ? normalize(filters.q).split(/\s+/).filter(Boolean) : [];
  return list.filter((p) => {
    if (filters.category && p.category !== filters.category) return false;
    if (filters.manufacturer && p.manufacturer !== filters.manufacturer) return false;
    if (filters.surface && !p.surfaces.includes(filters.surface as Surface)) return false;
    if (filters.task && !p.tasks.includes(filters.task)) return false;
    if (filters.type && p.materialType !== filters.type) return false;
    if (!terms.length) return true;
    const m = manufacturers.find((x) => x.slug === p.manufacturer);
    const haystack = normalize(
      [
        p.name,
        p.code ?? "",
        m?.name ?? "",
        p.summary,
        ...p.purpose,
        ...p.applicationAreas,
        ...p.keywords,
        ...p.specs.map((s) => `${s.label} ${s.value}`),
        p.consumption?.raw ?? "",
      ].join(" "),
    );
    return terms.every((t) => haystack.includes(t));
  });
}

export const PAGE_SIZE = 12;
export function paginate<T>(list: T[], page: number) {
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pages);
  return { items: list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE), page: current, pages };
}
