import type { Product } from "./schema";
import { catalog, MATERIAL_TYPE_LABELS } from "./repository";

/** Minimal, serialisable product data for client components (calculator, navigator, forms). */
export type ClientProduct = {
  slug: string;
  name: string;
  code: string | null;
  category: string;
  manufacturer: string;
  materialType: string;
  typeLabel: string;
  surfaces: string[];
  tasks: string[];
  objectTypes: string[];
  consumption: Product["consumption"];
  packages: Product["packages"];
  density: number | null;
  sourceUrl: string;
};

export function clientProducts(): ClientProduct[] {
  return catalog.products().map((p) => ({
    slug: p.slug,
    name: p.name,
    code: p.code,
    category: p.category,
    manufacturer: catalog.manufacturer(p.manufacturer)?.name ?? p.manufacturer,
    materialType: p.materialType,
    typeLabel: MATERIAL_TYPE_LABELS[p.materialType],
    surfaces: p.surfaces,
    tasks: p.tasks,
    objectTypes: p.objectTypes,
    consumption: p.consumption,
    packages: p.packages,
    density: p.density,
    sourceUrl: p.technicalSource.url,
  }));
}

export const clientCategories = () => catalog.categories().map((c) => ({ slug: c.slug, name: c.name }));
