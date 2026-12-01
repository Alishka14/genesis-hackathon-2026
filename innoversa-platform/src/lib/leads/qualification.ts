import type { LeadSubmissionParsed, QualificationTier } from "./schema";

/**
 * Transparent pre-qualification. Every point is explained in `reasons` so the
 * owner can see *why* a lead was tagged. Tags are advisory only — no lead is
 * ever rejected or hidden automatically.
 */
export const THRESHOLDS = { largeAreaM2: 1000, mediumAreaM2: 200, largeQtyKg: 1000, mediumQtyKg: 200, largeScore: 60 };

export function qualifyLead(l: LeadSubmissionParsed): { tier: QualificationTier; score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 0;
  const add = (pts: number, why: string) => {
    score += pts;
    reasons.push(`+${pts}: ${why}`);
  };

  const totalQty = l.calculations.reduce((s, c) => s + (c.rateUnit === "kg" ? c.withReserve : 0), 0);
  const area = Math.max(l.areaM2 ?? 0, ...l.calculations.map((c) => c.areaM2));

  if (l.company) add(20, "указана компания");
  if (l.objectType && l.objectType !== "other") add(10, "указан тип объекта");
  if (l.projectName) add(10, "указан проект / объект");
  if (l.materials.length) add(10, `указаны материалы (${l.materials.length})`);
  if (l.calculations.length) add(10, `приложен расчёт калькулятора (${l.calculations.length})`);
  if (area >= THRESHOLDS.largeAreaM2) add(25, `площадь ${Math.round(area)} м² ≥ ${THRESHOLDS.largeAreaM2} м²`);
  else if (area >= THRESHOLDS.mediumAreaM2) add(10, `площадь ${Math.round(area)} м² ≥ ${THRESHOLDS.mediumAreaM2} м²`);
  if (totalQty >= THRESHOLDS.largeQtyKg) add(25, `расчётный объём ${Math.round(totalQty)} кг ≥ ${THRESHOLDS.largeQtyKg} кг`);
  else if (totalQty >= THRESHOLDS.mediumQtyKg) add(10, `расчётный объём ${Math.round(totalQty)} кг ≥ ${THRESHOLDS.mediumQtyKg} кг`);
  if (l.files.length) add(15, `приложена спецификация (${l.files.length} файл.)`);
  if (l.deliveryDate) add(5, "указан срок поставки");
  if (l.city) add(5, "указан город");
  if (l.email) add(5, "указан e-mail");

  const hasProjectSignal = !!(l.company || l.objectType || l.materials.length || area || l.calculations.length || l.files.length);
  const isBig = area >= THRESHOLDS.largeAreaM2 || totalQty >= THRESHOLDS.largeQtyKg || l.files.length > 0;

  let tier: QualificationTier;
  if (score >= THRESHOLDS.largeScore && isBig && l.company) tier = "large_project";
  else if (l.requestType === "consultation" && !l.materials.length && !l.calculations.length) tier = "consultation";
  else if (l.company && (l.materials.length || l.calculations.length || l.objectType || l.files.length)) tier = "standard_b2b";
  else if (!hasProjectSignal) tier = "insufficient";
  else if (l.requestType === "consultation") tier = "consultation";
  else tier = "insufficient";

  if (!reasons.length) reasons.push("нет данных об объекте — требуется уточнение по телефону");
  return { tier, score, reasons };
}
