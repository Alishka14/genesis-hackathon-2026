import { z } from "zod";
import type { ConsumptionBasis, Product, Unit } from "./catalog/schema";

/**
 * Smart Material Calculator — preliminary quantity estimate.
 *
 * per_layer:      Q = area × rate × layers × reserve
 * per_thickness:  Q = area × rate × (thickness / referenceThickness) × reserve   (layers NOT multiplied)
 * system_total:   Q = area × rate × reserve                                      (layers NOT multiplied)
 *
 * Mass (kg) is never converted to volume (l) or vice versa without a confirmed density.
 * Package count is rounded up.
 */

export const calculatorInputSchema = z
  .object({
    areaM2: z.number({ error: "Укажите площадь" }).positive("Площадь должна быть больше 0").max(10_000_000, "Слишком большая площадь"),
    rate: z.number({ error: "Укажите норму расхода" }).positive("Норма расхода должна быть больше 0").max(50, "Проверьте норму расхода"),
    rateUnit: z.enum(["kg", "l"]),
    basis: z.enum(["per_layer", "per_thickness", "system_total"]),
    layers: z.number().int().min(1).max(20).default(1),
    thicknessMm: z.number().positive().max(100).optional(),
    referenceThicknessMm: z.number().positive().max(100).optional(),
    reservePercent: z.number().min(0, "Запас не может быть отрицательным").max(50, "Запас не более 50%").default(10),
    packageSize: z.number().positive().optional(),
    packageUnit: z.enum(["kg", "l"]).optional(),
    density: z.number().positive().nullable().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.basis === "per_thickness") {
      if (!v.thicknessMm) ctx.addIssue({ code: "custom", path: ["thicknessMm"], message: "Укажите толщину покрытия по проекту" });
      if (!v.referenceThicknessMm) ctx.addIssue({ code: "custom", path: ["referenceThicknessMm"], message: "Нет опорной толщины для нормы" });
    }
  });

export type CalculatorInput = z.input<typeof calculatorInputSchema>;

export type CalculatorResult = {
  theoretical: number;
  withReserve: number;
  unit: Unit;
  packages: number | null;
  packageSize: number | null;
  packageUnit: Unit | null;
  packageNote: string | null;
  formula: string;
  assumptions: string[];
};

const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

export function calculate(raw: CalculatorInput): CalculatorResult {
  const input = calculatorInputSchema.parse(raw);
  const reserveFactor = 1 + input.reservePercent / 100;
  let multiplier: number;
  let formula: string;
  const assumptions: string[] = [];

  switch (input.basis as ConsumptionBasis) {
    case "per_layer":
      multiplier = input.layers;
      formula = `${input.areaM2} м² × ${input.rate} ${input.rateUnit}/м² × ${input.layers} сл. × ${round(reserveFactor, 3)}`;
      assumptions.push("Норма задана на один слой — умножается на количество слоёв.");
      break;
    case "per_thickness": {
      multiplier = input.thicknessMm! / input.referenceThicknessMm!;
      formula = `${input.areaM2} м² × ${input.rate} ${input.rateUnit}/м² × (${input.thicknessMm} мм / ${input.referenceThicknessMm} мм) × ${round(reserveFactor, 3)}`;
      assumptions.push(
        `Норма задана для толщины ${input.referenceThicknessMm} мм и пересчитана пропорционально толщине ${input.thicknessMm} мм. Количество слоёв повторно не умножается.`,
      );
      break;
    }
    case "system_total":
      multiplier = 1;
      formula = `${input.areaM2} м² × ${input.rate} ${input.rateUnit}/м² (на систему) × ${round(reserveFactor, 3)}`;
      assumptions.push("Норма задана на всю систему покрытия — количество слоёв повторно не умножается.");
      break;
  }

  const theoretical = input.areaM2 * input.rate * multiplier;
  const withReserve = theoretical * reserveFactor;
  assumptions.push(`Технологический запас ${input.reservePercent}% учитывает потери при нанесении, сложность конструкций и остатки в таре.`);

  let packages: number | null = null;
  let packageNote: string | null = null;
  const packageSize = input.packageSize ?? null;
  const packageUnit = (input.packageUnit ?? null) as Unit | null;

  if (packageSize && packageUnit) {
    if (packageUnit === input.rateUnit) {
      // Small epsilon prevents 31.0000000001 → 32 due to floating point noise.
      packages = Math.ceil(withReserve / packageSize - 1e-9);
      packageNote = `Округлено вверх до целой упаковки ${packageSize} ${packageUnit}.`;
    } else if (input.density) {
      const converted = input.rateUnit === "kg" ? withReserve / input.density : withReserve * input.density;
      packages = Math.ceil(converted / packageSize - 1e-9);
      packageNote = `Пересчёт ${input.rateUnit} → ${packageUnit} по подтверждённой плотности ${input.density} кг/л.`;
    } else {
      packageNote = `Фасовка указана в ${packageUnit === "l" ? "литрах" : "килограммах"}, норма — в ${
        input.rateUnit === "kg" ? "килограммах" : "литрах"
      }. Без подтверждённой плотности пересчёт не выполняется — уточните у менеджера.`;
    }
  }

  return {
    theoretical: round(theoretical),
    withReserve: round(withReserve),
    unit: input.rateUnit,
    packages,
    packageSize,
    packageUnit,
    packageNote,
    formula,
    assumptions,
  };
}

/** Default calculator inputs derived from a catalog product's confirmed data. */
export function defaultsFromProduct(p: Product) {
  const c = p.consumption;
  const pkg = p.packages[0];
  return {
    hasRate: !!c,
    rate: c ? c.max : undefined, // upper bound of the published range = conservative estimate
    rateMin: c?.min,
    rateMax: c?.max,
    rateUnit: (c?.unit ?? pkg?.unit ?? "kg") as Unit,
    basis: (c?.basis ?? "per_layer") as ConsumptionBasis,
    referenceThicknessMm: c?.referenceThicknessMm,
    packageSize: pkg?.size,
    packageUnit: pkg?.unit,
    density: p.density,
    rawRate: c?.raw,
  };
}

export const FIRE_PROTECTION_DISCLAIMER =
  "Предварительная оценка количества материала. Не является инженерным расчётом огнезащиты и не подтверждает соответствие требованиям пожарной безопасности. Толщина покрытия определяется проектом огнезащиты по требуемому пределу огнестойкости, приведённой толщине металла и сертифицированной системе покрытия.";

export const GENERAL_DISCLAIMER =
  "Расчёт предварительный и основан на нормах расхода, опубликованных на странице товара. Фактический расход зависит от способа нанесения, подготовки и рельефа поверхности. Перед закупкой сверяйте данные с техническим листом производителя.";
