import { z } from "zod";

/** Units a consumption rate or package can be expressed in. Mass and volume are never mixed without density. */
export const unitSchema = z.enum(["kg", "l"]);
export type Unit = z.infer<typeof unitSchema>;

/**
 * How the manufacturer states the consumption rate:
 * - per_layer: rate per m² per one layer → multiply by layer count
 * - per_thickness: rate per m² at a reference thickness (mm) → scale by project thickness, never by layers
 * - system_total: rate per m² for the whole coating system → no layer multiplication
 */
export const consumptionBasisSchema = z.enum(["per_layer", "per_thickness", "system_total"]);
export type ConsumptionBasis = z.infer<typeof consumptionBasisSchema>;

export const surfaceSchema = z.enum(["metal", "concrete", "asphalt", "wood", "facade"]);
export type Surface = z.infer<typeof surfaceSchema>;

export const materialTypeSchema = z.enum([
  "fire-retardant",
  "primer",
  "enamel",
  "paint",
  "lacquer",
  "floor",
  "impregnation",
  "solvent",
]);
export type MaterialType = z.infer<typeof materialTypeSchema>;

const sourceSchema = z.object({
  url: z.string().url(),
  title: z.string(),
  publisher: z.string(),
  retrievedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const consumptionSchema = z
  .object({
    min: z.number().positive(),
    max: z.number().positive(),
    unit: unitSchema,
    basis: consumptionBasisSchema,
    raw: z.string(),
    referenceThicknessMm: z.number().positive().optional(),
    note: z.string().optional(),
  })
  .refine((c) => c.max >= c.min, "max must be >= min")
  .refine((c) => c.basis !== "per_thickness" || c.referenceThicknessMm !== undefined, "per_thickness needs referenceThicknessMm");

export const productSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(3),
  code: z.string().nullable(),
  manufacturer: z.string(),
  category: z.string(),
  materialType: materialTypeSchema,
  summary: z.string(),
  purpose: z.array(z.string()),
  surfaces: z.array(surfaceSchema),
  usage: z.string(),
  applicationAreas: z.array(z.string()),
  objectTypes: z.array(z.string()),
  tasks: z.array(z.string()),
  specs: z.array(z.object({ label: z.string(), value: z.string() })),
  consumption: consumptionSchema.nullable(),
  density: z.number().positive().nullable(),
  numberOfLayers: z.number().int().positive().nullable(),
  packages: z.array(z.object({ size: z.number().positive(), unit: unitSchema, label: z.string() })),
  components: z.string(),
  storage: z.string(),
  calculationMethod: z.string(),
  technicalSource: sourceSchema,
  sourceDate: z.string(),
  sourceNotes: z.array(z.string()),
  documents: z.array(z.object({ title: z.string(), url: z.string() })),
  related: z.array(z.string()),
  keywords: z.array(z.string()),
  dataStatus: z.enum(["source-confirmed", "owner-confirmed", "manufacturer-confirmed"]),
});
export type Product = z.infer<typeof productSchema>;

export const categorySchema = z.object({
  slug: z.string(),
  name: z.string(),
  nameKz: z.string(),
  short: z.string(),
  description: z.string(),
  sourceGroup: z.string(),
});
export type Category = z.infer<typeof categorySchema>;

export const manufacturerSchema = z.object({
  slug: z.string(),
  name: z.string(),
  legalName: z.string().nullable(),
  country: z.string(),
  relationship: z.string(),
  description: z.string(),
  source: z.string().url(),
  verifiedAt: z.string(),
  pending: z.string(),
});
export type Manufacturer = z.infer<typeof manufacturerSchema>;

export const solutionSchema = z.object({
  slug: z.string(),
  name: z.string(),
  nameKz: z.string(),
  lead: z.string(),
  tasks: z.array(z.string()),
  typicalZones: z.array(z.string()),
  inputs: z.array(z.string()),
});
export type Solution = z.infer<typeof solutionSchema>;

export const industrySchema = z.object({
  slug: z.string(),
  name: z.string(),
  nameKz: z.string(),
  lead: z.string(),
  categories: z.array(z.string()),
  caution: z.string(),
});
export type Industry = z.infer<typeof industrySchema>;

const blockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("h2"), text: z.string() }),
  z.object({ type: z.literal("p"), text: z.string() }),
  z.object({ type: z.literal("formula"), text: z.string() }),
  z.object({ type: z.literal("list"), items: z.array(z.string()) }),
]);
export type ArticleBlock = z.infer<typeof blockSchema>;

export const articleSchema = z.object({
  slug: z.string(),
  title: z.string(),
  question: z.string(),
  answer: z.string(),
  body: z.array(blockSchema),
  applicability: z.string(),
  relatedProducts: z.array(z.string()),
  sources: z.array(z.object({ title: z.string(), url: z.string() })),
  cta: z.enum(["calculator", "navigator", "consultation", "request"]),
  updatedAt: z.string(),
  reviewStatus: z.string(),
});
export type Article = z.infer<typeof articleSchema>;

export const faqSchema = z.array(z.object({ q: z.string(), a: z.string() }));
