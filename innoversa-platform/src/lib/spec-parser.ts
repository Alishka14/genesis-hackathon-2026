/**
 * DEMO "AI Specification Assistant" — a deterministic, rule-based SIMULATION.
 * No AI service is called and no document leaves the browser. In production
 * an approved LLM/OCR pipeline could replace `parseLine`, but every proposed
 * substitution of a technically significant material must be confirmed by a specialist.
 */
export type SpecProduct = { slug: string; name: string; code: string | null; tasks: string[]; materialType: string; keywords?: string[] };

export type ParsedLine = {
  raw: string;
  name: string;
  quantity: number | null;
  unit: "кг" | "л" | "м²" | "т" | "шт" | null;
  match: { slug: string; name: string; kind: "exact" | "keyword" } | null;
  analogs: Array<{ slug: string; name: string }>;
  missing: string[];
};

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[еe]/g, "e")
    .replace(/[рp]/g, "p")
    .replace(/[сc]/g, "c")
    .replace(/[кk]/g, "k")
    .replace(/[аa]/g, "a")
    .replace(/[оo]/g, "o")
    .replace(/[тt]/g, "t")
    .replace(/[вb]/g, "b")
    .replace(/[хx]/g, "x")
    .replace(/\s+/g, " ");

// `\b` is ASCII-only in JS, so a Unicode lookahead is used after Cyrillic units.
const UNIT_RE = /(\d[\d\s]*(?:[.,]\d+)?)\s*(кг|л|м2|м²|т|шт)(?![\p{L}\d])/giu;

const RULES: Array<{ re: RegExp; task?: string; type?: string; slugs?: string[]; missing?: string[] }> = [
  { re: /огнезащ/i, task: "ognezaschita", missing: ["требуемый предел огнестойкости", "приведённая толщина металла", "сертифицированная система покрытия"] },
  { re: /цинк/i, slugs: ["politaks-44ep-2zn"] },
  { re: /разметк/i, slugs: ["politaks-11ak-1-75"] },
  { re: /наливн.*пол|пол.*наливн/i, task: "promyshlennye-poly", type: "floor", missing: ["толщина слоя", "грунтовочный слой считается отдельно"] },
  { re: /грунт.*металл|металл.*грунт|гф-?021/i, slugs: ["politaks-88al-1gs", "politaks-88epv-2gs"] },
  { re: /растворит|разбавит|р-4/i, slugs: ["politaks-r"], missing: ["совместимость с основным материалом"] },
  { re: /фасад/i, slugs: ["politaks-11ak-1-70"] },
];

export function parseLine(raw: string, products: SpecProduct[]): ParsedLine {
  const all = [...raw.matchAll(UNIT_RE)];
  const m = all.length ? all[all.length - 1] : null; // quantity is usually the last figure on the line
  const quantity = m ? Number(m[1].replace(/\s/g, "").replace(",", ".")) : null;
  const unit = m ? ((m[2].toLowerCase() === "м2" ? "м²" : m[2].toLowerCase()) as ParsedLine["unit"]) : null;
  const name = raw.replace(/^\s*\d+[.)]\s*/, "").split(/\s[—-]\s/)[0].trim();
  const n = norm(raw);
  const missing: string[] = [];
  if (quantity === null) missing.push("количество");
  if (unit === "м²") missing.push("количество материала (дана площадь — нужен расчёт)");

  // 1. Exact product code in the line.
  const exact = products.find((p) => {
    const code = p.code ? norm(p.code.replace(/^Политакс\s*/i, "")) : "";
    return code.length >= 5 && n.includes(code); // short codes (e.g. «Р») would match anything
  });
  if (exact) return { raw, name, quantity, unit, match: { slug: exact.slug, name: exact.name, kind: "exact" }, analogs: [], missing };

  // 2. Keyword rules → candidates (never auto-substituted).
  for (const r of RULES) {
    if (!r.re.test(raw)) continue;
    const cands = r.slugs ? products.filter((p) => r.slugs!.includes(p.slug)) : products.filter((p) => (!r.task || p.tasks.includes(r.task)) && (!r.type || p.materialType === r.type));
    const isAnalog = /гф-?021|р-4/i.test(raw) || !!r.task;
    return {
      raw,
      name,
      quantity,
      unit,
      match: !isAnalog && cands.length === 1 ? { slug: cands[0].slug, name: cands[0].name, kind: "keyword" } : null,
      analogs: !isAnalog && cands.length === 1 ? [] : cands.slice(0, 4).map((p) => ({ slug: p.slug, name: p.name })),
      missing: [...missing, ...(r.missing ?? []), ...(isAnalog ? ["замена материала требует подтверждения специалиста"] : [])],
    };
  }
  return { raw, name, quantity, unit, match: null, analogs: [], missing: [...missing, "позиция не найдена в каталоге — уточнение у менеджера"] };
}

export const DEMO_SPECIFICATION = `ТЕСТОВАЯ СПЕЦИФИКАЦИЯ (вымышленный объект «Склад-демо»)
1. Грунтовка ГФ-021 по металлу — 450 кг
2. Эмаль эпоксидная Политакс 22EP 2S, 2 слоя — 1 200 кг
3. Огнезащитный состав для металлоконструкций, R90 — 3 400 м2
4. Наливной пол эпоксидный 33EP 2СВ, толщина 2 мм — 1 800 м2
5. Краска для разметки парковки, белая — 60 кг
6. Цинкосодержащий грунт по металлу — количество уточняется
7. Растворитель Р-4 — 100 л`;
