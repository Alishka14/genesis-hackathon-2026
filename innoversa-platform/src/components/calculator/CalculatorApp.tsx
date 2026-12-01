"use client";
import "@/lib/zod-setup";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Calculator, Check, FilePlus2 } from "lucide-react";
import { calculate, FIRE_PROTECTION_DISCLAIMER, GENERAL_DISCLAIMER, type CalculatorResult } from "@/lib/calculator";
import type { ClientProduct } from "@/lib/catalog/client-data";
import type { ConsumptionBasis, Unit } from "@/lib/catalog/schema";
import { OBJECT_TYPES, type CalculationSnapshot } from "@/lib/leads/schema";
import { basket } from "@/lib/client/request-basket";
import { track } from "@/lib/client/tracking";
import { href, type Locale } from "@/lib/i18n";

const SURFACES: Record<string, string> = { metal: "Металл", concrete: "Бетон", asphalt: "Асфальт", wood: "Дерево", facade: "Фасад / штукатурка" };
const BASIS_LABEL: Record<ConsumptionBasis, string> = {
  per_layer: "на 1 слой",
  per_thickness: "при опорной толщине",
  system_total: "на всю систему покрытия",
};
const fmt = (n: number) => n.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
const unitRu = (u: Unit) => (u === "kg" ? "кг" : "л");
const num = (v: string) => (v.trim() === "" ? NaN : Number(v.replace(",", ".")));

type Props = {
  locale: Locale;
  products: ClientProduct[];
  categories: Array<{ slug: string; name: string }>;
  initialProduct?: string;
  compact?: boolean;
};

export function CalculatorApp({ locale, products, categories, initialProduct, compact = false }: Props) {
  const router = useRouter();
  const initial = products.find((p) => p.slug === initialProduct);
  const [objectType, setObjectType] = useState<string>("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const product = products.find((p) => p.slug === slug);
  const [surface, setSurface] = useState(initial?.surfaces[0] ?? "");
  const [area, setArea] = useState("");
  const [layers, setLayers] = useState("2");
  const [thickness, setThickness] = useState("");
  const [rate, setRate] = useState(initial?.consumption ? String(initial.consumption.max) : "");
  const [manualUnit, setManualUnit] = useState<Unit>("kg");
  const [manualBasis, setManualBasis] = useState<ConsumptionBasis>("per_layer");
  const [reserve, setReserve] = useState("10");
  const [delivery, setDelivery] = useState("");
  const [result, setResult] = useState<CalculatorResult | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [added, setAdded] = useState(false);
  const started = useRef(false);

  const visible = useMemo(() => products.filter((p) => !category || p.category === category), [products, category]);
  const c = product?.consumption ?? null;
  const manualRate = !c || (rate !== "" && num(rate) !== c.max);
  const basis: ConsumptionBasis = c ? c.basis : manualBasis;
  const unit: Unit = c ? c.unit : manualUnit;
  const isFire = product?.materialType === "fire-retardant";
  const pkg = product?.packages[0];
  const outOfRange = c && !isNaN(num(rate)) && (num(rate) < c.min || num(rate) > c.max);

  const start = () => {
    if (!started.current) {
      started.current = true;
      track("calculator_started", product ? { productSlug: product.slug } : {});
    }
  };

  function selectProduct(s: string) {
    start();
    setSlug(s);
    const p = products.find((x) => x.slug === s);
    setResult(null);
    setAdded(false);
    if (p) {
      setCategory(p.category);
      setRate(p.consumption ? String(p.consumption.max) : "");
      if (p.surfaces.length && !p.surfaces.includes(surface)) setSurface(p.surfaces[0]);
      track("material_selected", { productSlug: p.slug });
    } else setRate("");
  }

  function run(): CalculatorResult | null {
    start();
    setAdded(false);
    try {
      const r = calculate({
        areaM2: num(area),
        rate: num(rate),
        rateUnit: unit,
        basis,
        layers: basis === "per_layer" ? Math.round(num(layers)) || 1 : 1,
        thicknessMm: basis === "per_thickness" ? num(thickness) : undefined,
        referenceThicknessMm: basis === "per_thickness" ? (c?.referenceThicknessMm ?? 1) : undefined,
        reservePercent: num(reserve),
        packageSize: pkg?.size,
        packageUnit: pkg?.unit,
        density: product?.density ?? null,
      });
      setErrors([]);
      setResult(r);
      track("calculator_completed", product ? { productSlug: product.slug } : {});
      return r;
    } catch (e: unknown) {
      const issues = (e as { issues?: Array<{ message: string }> }).issues;
      setErrors(issues?.map((i) => i.message) ?? ["Проверьте введённые данные"]);
      setResult(null);
      return null;
    }
  }

  function snapshot(r: CalculatorResult): CalculationSnapshot {
    return {
      productSlug: product?.slug ?? null,
      productName: product?.name ?? "Материал (норма введена вручную)",
      areaM2: num(area),
      layers: basis === "per_layer" ? Math.round(num(layers)) || 1 : null,
      thicknessMm: basis === "per_thickness" ? num(thickness) : null,
      rate: num(rate),
      rateUnit: unit,
      basis,
      reservePercent: num(reserve),
      theoretical: r.theoretical,
      withReserve: r.withReserve,
      packages: r.packages,
      packageLabel: pkg?.label ?? null,
      surface: surface ? SURFACES[surface] : null,
      manualRate: !!manualRate,
    };
  }

  function addToRequest(go: "quote" | "consultation" | null) {
    const r = result ?? run();
    if (!r) return;
    basket.addCalculation(snapshot(r));
    basket.setContext({ objectType: objectType || undefined, city: city || undefined, deliveryDate: delivery || undefined });
    setAdded(true);
    if (go === "quote") {
      track("quote_requested", product ? { productSlug: product.slug } : {});
      router.push(href(locale, "/request/?from=calculator"));
    }
    if (go === "consultation") {
      track("consultation_requested", product ? { productSlug: product.slug } : {});
      router.push(href(locale, "/request/?type=consultation&from=calculator"));
    }
  }

  const L = "field-label";
  return (
    <div className={`grid gap-0 border border-graphite bg-white ${compact ? "" : "lg:grid-cols-12"}`} data-testid="calculator">
      <form
        className={`p-5 md:p-8 ${compact ? "" : "lg:col-span-7 lg:border-r lg:border-graphite"}`}
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
        onChange={start}
        noValidate
      >
        <fieldset className="grid gap-5 md:grid-cols-2">
          <legend className="eyebrow mb-5">01 · Объект</legend>
          <div>
            <label className={L} htmlFor="calc-object">
              Тип строительного объекта
            </label>
            <select id="calc-object" className="field" value={objectType} onChange={(e) => setObjectType(e.target.value)}>
              <option value="">Не выбран</option>
              {Object.entries(OBJECT_TYPES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={L} htmlFor="calc-city">
              Город
            </label>
            <input id="calc-city" className="field" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Астана" autoComplete="address-level2" />
          </div>
        </fieldset>

        <fieldset className="mt-8 grid gap-5 md:grid-cols-2">
          <legend className="eyebrow mb-5">02 · Материал</legend>
          <div>
            <label className={L} htmlFor="calc-category">
              Категория продукции
            </label>
            <select
              id="calc-category"
              className="field"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (product && e.target.value && product.category !== e.target.value) selectProduct("");
              }}
            >
              <option value="">Все категории</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={L} htmlFor="calc-product">
              Материал
            </label>
            <select id="calc-product" className="field" value={slug} onChange={(e) => selectProduct(e.target.value)}>
              <option value="">Ввести норму расхода вручную</option>
              {visible.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.code ? `${p.code} — ` : ""}
                  {p.name.replace(/ Политакс .*$/, "")}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={L} htmlFor="calc-surface">
              Тип поверхности
            </label>
            <select id="calc-surface" className="field" value={surface} onChange={(e) => setSurface(e.target.value)}>
              <option value="">Не указан</option>
              {Object.entries(SURFACES)
                .filter(([k]) => !product || !product.surfaces.length || product.surfaces.includes(k))
                .map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className={L} htmlFor="calc-area">
              Площадь поверхности, м²
            </label>
            <input id="calc-area" className="field mono" inputMode="decimal" value={area} onChange={(e) => setArea(e.target.value)} placeholder="например, 1500" aria-describedby="calc-area-hint" />
            <p id="calc-area-hint" className="field-hint">
              Площадь окрашиваемой поверхности, а не площадь объекта.
            </p>
          </div>
        </fieldset>

        <fieldset className="mt-8 grid gap-5 md:grid-cols-2">
          <legend className="eyebrow mb-5">03 · Норма расхода и параметры</legend>
          <div className="md:col-span-2">
            <label className={L} htmlFor="calc-rate">
              Норма расхода, {unitRu(unit)}/м² {BASIS_LABEL[basis]}
              {basis === "per_thickness" && c?.referenceThicknessMm ? ` ${String(c.referenceThicknessMm).replace(".", ",")} мм` : ""}
            </label>
            <input id="calc-rate" className="field mono" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} aria-describedby="calc-rate-hint" />
            <p id="calc-rate-hint" className="field-hint">
              {c ? (
                <>
                  По данным источника: <span className="mono">{c.raw}</span>. По умолчанию — верхняя граница диапазона.{" "}
                  <a className="link" href={product!.sourceUrl} target="_blank" rel="noopener noreferrer">
                    Источник
                  </a>
                </>
              ) : product ? (
                "Норма расхода в источнике не опубликована — введите значение из проекта/TDS или запросите консультацию."
              ) : (
                "Введите норму из технического листа производителя."
              )}
            </p>
            {outOfRange && <p className="field-hint text-warn">Значение вне диапазона источника ({c!.raw}). Расчёт будет помечен как ручной.</p>}
          </div>
          {!c && (
            <>
              <div>
                <label className={L} htmlFor="calc-unit">
                  Единица нормы
                </label>
                <select id="calc-unit" className="field" value={manualUnit} onChange={(e) => setManualUnit(e.target.value as Unit)}>
                  <option value="kg">кг/м²</option>
                  <option value="l">л/м²</option>
                </select>
              </div>
              <div>
                <label className={L} htmlFor="calc-basis">
                  Как указана норма
                </label>
                <select id="calc-basis" className="field" value={manualBasis} onChange={(e) => setManualBasis(e.target.value as ConsumptionBasis)}>
                  <option value="per_layer">На один слой</option>
                  <option value="system_total">На всю систему покрытия</option>
                </select>
              </div>
            </>
          )}
          {basis === "per_layer" && (
            <div>
              <label className={L} htmlFor="calc-layers">
                Количество слоёв
              </label>
              <input id="calc-layers" className="field mono" inputMode="numeric" value={layers} onChange={(e) => setLayers(e.target.value)} />
              <p className="field-hint">По проекту или техническому листу.</p>
            </div>
          )}
          {basis === "per_thickness" && (
            <div>
              <label className={L} htmlFor="calc-thickness">
                Толщина покрытия по проекту, мм
              </label>
              <input id="calc-thickness" className="field mono" inputMode="decimal" value={thickness} onChange={(e) => setThickness(e.target.value)} placeholder={String(c?.referenceThicknessMm ?? 1).replace(".", ",")} />
              <p className="field-hint">{isFire ? "Из проекта огнезащиты. Слои не умножаются." : "Слои повторно не умножаются."}</p>
            </div>
          )}
          <div>
            <label className={L} htmlFor="calc-reserve">
              Технологический запас, %
            </label>
            <input id="calc-reserve" className="field mono" inputMode="decimal" value={reserve} onChange={(e) => setReserve(e.target.value)} />
          </div>
          {!compact && (
            <div>
              <label className={L} htmlFor="calc-delivery">
                Требуемый срок поставки
              </label>
              <input id="calc-delivery" type="month" className="field" value={delivery} onChange={(e) => setDelivery(e.target.value)} />
            </div>
          )}
        </fieldset>

        {isFire && (
          <div className="mt-6 flex gap-3 border-l-4 border-accent bg-paper p-4 text-sm">
            <AlertTriangle className="mt-0.5 shrink-0 text-accent-ink" size={18} aria-hidden="true" />
            <p>{FIRE_PROTECTION_DISCLAIMER}</p>
          </div>
        )}
        {errors.length > 0 && (
          <ul className="mt-6 border-l-4 border-danger bg-paper p-4 text-sm text-danger" role="alert">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="submit" className="btn btn-dark">
            <Calculator size={18} aria-hidden="true" />
            Рассчитать
          </button>
          <Link href={href(locale, "/request/?type=consultation&from=calculator")} className="btn btn-outline" onClick={() => track("consultation_requested")}>
            Нет нормы — получить консультацию
          </Link>
        </div>
      </form>

      <section className={`bg-graphite p-5 text-paper md:p-8 ${compact ? "" : "lg:col-span-5"}`} aria-live="polite" aria-label="Результат расчёта">
        <p className="eyebrow mb-6 text-steel-2">04 · Результат</p>
        {!result ? (
          <div className="text-paper/70">
            <p className="text-lg">Укажите площадь и норму расхода, затем нажмите «Рассчитать».</p>
            <p className="mt-4 text-sm">
              Формула для нормы на слой: <span className="mono text-paper">площадь × расход на м² × слои × коэффициент запаса</span>.
            </p>
          </div>
        ) : (
          <div data-testid="calc-result">
            <dl className="grid grid-cols-2 gap-px bg-line-dark">
              <div className="bg-graphite p-4">
                <dt className="text-xs text-steel-2">Теоретический расход</dt>
                <dd className="mono mt-1 text-2xl">
                  {fmt(result.theoretical)} {unitRu(result.unit)}
                </dd>
              </div>
              <div className="bg-graphite p-4">
                <dt className="text-xs text-steel-2">С запасом {reserve}%</dt>
                <dd className="mono mt-1 text-2xl text-accent" data-testid="calc-with-reserve">
                  {fmt(result.withReserve)} {unitRu(result.unit)}
                </dd>
              </div>
              <div className="col-span-2 bg-graphite p-4">
                <dt className="text-xs text-steel-2">Количество упаковок</dt>
                <dd className="mono mt-1 text-2xl" data-testid="calc-packages">
                  {result.packages !== null ? `${result.packages} × ${pkg?.label ?? ""}` : "—"}
                </dd>
                {result.packageNote && <p className="mt-2 text-xs text-paper/70">{result.packageNote}</p>}
              </div>
            </dl>
            <h3 className="eyebrow mt-6 mb-2 text-steel-2">Параметры расчёта</h3>
            <p className="mono text-sm break-words text-paper/90">{result.formula}</p>
            <h3 className="eyebrow mt-6 mb-2 text-steel-2">Допущения и ограничения</h3>
            <ul className="space-y-2 text-sm text-paper/80">
              {result.assumptions.map((a) => (
                <li key={a}>— {a}</li>
              ))}
              {manualRate && <li>— Норма расхода введена/изменена вручную пользователем.</li>}
              <li>— {GENERAL_DISCLAIMER}</li>
              {isFire && <li>— {FIRE_PROTECTION_DISCLAIMER}</li>}
            </ul>
            <div className="mt-8 flex flex-col gap-3">
              <button type="button" className="btn btn-primary" onClick={() => addToRequest("quote")}>
                Запросить коммерческое предложение
              </button>
              <button type="button" className="btn btn-outline-light" onClick={() => addToRequest(null)} data-testid="calc-add">
                {added ? <Check size={18} aria-hidden="true" /> : <FilePlus2 size={18} aria-hidden="true" />}
                {added ? "Расчёт добавлен в заявку" : "Добавить расчёт к проектной заявке"}
              </button>
              <button type="button" className="btn btn-outline-light" onClick={() => addToRequest("consultation")}>
                Получить консультацию
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
