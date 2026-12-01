"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, ArrowRight, Check } from "lucide-react";
import type { ClientProduct } from "@/lib/catalog/client-data";
import { basket } from "@/lib/client/request-basket";
import { track } from "@/lib/client/tracking";
import { href, type Locale } from "@/lib/i18n";

const OBJECTS: Array<[string, string]> = [
  ["zhilye-kompleksy", "Жилой комплекс"],
  ["skladskie-kompleksy", "Складской комплекс"],
  ["promyshlennye-predpriyatiya", "Промышленное предприятие"],
  ["kommercheskie-zdaniya", "Коммерческое здание"],
  ["metallokonstrukcii", "Металлоконструкции"],
  ["infrastrukturnye-obekty", "Инфраструктурный объект"],
  ["other", "Другой объект"],
];
const TASKS: Array<[string, string]> = [
  ["ognezaschita", "Огнезащита"],
  ["antikorrozionnaya-zaschita", "Антикоррозионная защита"],
  ["zaschita-betona", "Защита бетонных поверхностей"],
  ["promyshlennye-poly", "Промышленное напольное покрытие"],
  ["fasady-i-otdelka", "Отделка / фасады"],
  ["dorozhnaya-razmetka", "Разметка территорий"],
  ["other", "Другая задача"],
];
const SURFACES: Array<[string, string]> = [
  ["metal", "Металл"],
  ["concrete", "Бетон"],
  ["asphalt", "Асфальт"],
  ["facade", "Фасад / штукатурка"],
  ["wood", "Дерево"],
  ["unknown", "Не знаю / разные"],
];
const ENVS: Array<[string, string]> = [
  ["indoor", "Внутри помещения"],
  ["outdoor", "Снаружи / атмосфера"],
  ["aggressive", "Агрессивная среда (химия, кислоты, ГСМ)"],
  ["unknown", "Не определено"],
];
const STEP_NAMES = ["Тип объекта", "Задача", "Поверхность и условия", "Категории материалов", "Расчёт или консультация", "Проектная заявка"];

type Props = { locale: Locale; products: ClientProduct[]; categories: Array<{ slug: string; name: string }> };

function Options({ name, value, onChange, options }: { name: string; value: string; onChange: (v: string) => void; options: Array<[string, string]> }) {
  return (
    <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3" role="radiogroup">
      {options.map(([v, l]) => (
        <label key={v} className={`flex min-h-16 cursor-pointer items-center gap-3 p-4 text-[15px] font-medium ${value === v ? "bg-graphite text-paper" : "bg-white hover:bg-paper"}`}>
          <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} className="sr-only" />
          <span className={`flex h-5 w-5 shrink-0 items-center justify-center border ${value === v ? "border-accent bg-accent text-graphite" : "border-steel"}`}>{value === v && <Check size={14} aria-hidden="true" />}</span>
          {l}
        </label>
      ))}
    </div>
  );
}

export function NavigatorApp({ locale, products, categories }: Props) {
  const sp = useSearchParams();
  const router = useRouter();
  const [step, setStep] = useState(sp.get("object") ? (sp.get("task") ? 2 : 1) : sp.get("task") ? 0 : 0);
  const [object, setObject] = useState(sp.get("object") ?? "");
  const [task, setTask] = useState(sp.get("task") ?? "");
  const [surface, setSurface] = useState("");
  const [env, setEnv] = useState("");
  const [hasFireProject, setHasFireProject] = useState("");
  const [picked, setPicked] = useState<string[]>([]);

  const analysis = useMemo(() => {
    const reasons: string[] = [];
    let blocked = false;
    if (task === "other" || object === "other") {
      blocked = true;
      reasons.push("Задача или тип объекта вне типовых сценариев — подбор выполняет специалист.");
    }
    if (surface === "unknown") {
      blocked = true;
      reasons.push("Тип поверхности не определён — без него нельзя выбрать систему покрытия.");
    }
    if (task === "ognezaschita" && hasFireProject !== "yes") {
      blocked = true;
      reasons.push("Для огнезащиты нужны требуемый предел огнестойкости и приведённая толщина металла (проект огнезащиты).");
    }
    if (env === "aggressive") reasons.push("Агрессивная среда: для подбора нужен перечень веществ и условий — кандидаты требуют подтверждения специалистом.");
    if (env === "unknown") reasons.push("Условия эксплуатации не определены — уточните их с менеджером.");
    const candidates = products.filter(
      (p) =>
        p.tasks.includes(task) &&
        (surface === "" || surface === "unknown" || p.surfaces.includes(surface)) &&
        (object === "" || object === "other" || p.objectTypes.includes(object)) &&
        p.materialType !== "solvent",
    );
    const cats = [...new Set(products.filter((p) => p.tasks.includes(task)).map((p) => p.category))];
    if (!blocked && candidates.length === 0) reasons.push("В демо-каталоге нет материала под это сочетание параметров.");
    return { blocked: blocked || candidates.length === 0, reasons, candidates, cats };
  }, [task, surface, object, env, hasFireProject, products]);

  const canNext = [!!object, !!task, !!surface && !!env && (task !== "ognezaschita" || !!hasFireProject), true, true, true][step];

  function go(n: number) {
    setStep(n);
    if (n === 3) track("material_selected", {});
    window.scrollTo({ top: (document.getElementById("navigator")?.offsetTop ?? 0) - 90, behavior: "smooth" });
  }

  function toRequest(consult: boolean) {
    const chosen = products.filter((p) => picked.includes(p.slug));
    chosen.forEach((p) => basket.addMaterial({ slug: p.slug, name: p.name, quantity: "" }));
    basket.setContext({ objectType: object && object !== "other" ? object : undefined, task });
    track(consult ? "consultation_requested" : "quote_requested");
    router.push(href(locale, `/request/?from=navigator${consult ? "&type=consultation" : ""}`));
  }

  return (
    <div id="navigator" className="border border-graphite bg-white" data-testid="navigator">
      <ol className="mono grid grid-cols-3 border-b border-graphite text-[11px] md:grid-cols-6" aria-label="Шаги навигатора">
        {STEP_NAMES.map((n, i) => (
          <li key={n} aria-current={i === step ? "step" : undefined} className={`border-r border-line px-3 py-3 last:border-r-0 ${i === step ? "bg-graphite text-paper" : i < step ? "text-graphite" : "text-steel"}`}>
            <span className={i === step ? "text-accent" : "text-accent-ink"}>{String(i + 1).padStart(2, "0")}</span> {n}
          </li>
        ))}
      </ol>
      <div className="p-5 md:p-8">
        {step === 0 && (
          <fieldset>
            <legend className="mb-6 text-2xl font-semibold">Какой объект комплектуется?</legend>
            <Options name="object" value={object} onChange={setObject} options={OBJECTS} />
          </fieldset>
        )}
        {step === 1 && (
          <fieldset>
            <legend className="mb-6 text-2xl font-semibold">Какую задачу нужно решить?</legend>
            <Options name="task" value={task} onChange={setTask} options={TASKS} />
          </fieldset>
        )}
        {step === 2 && (
          <div className="space-y-8">
            <fieldset>
              <legend className="mb-4 text-xl font-semibold">Тип поверхности</legend>
              <Options name="surface" value={surface} onChange={setSurface} options={SURFACES} />
            </fieldset>
            <fieldset>
              <legend className="mb-4 text-xl font-semibold">Условия эксплуатации</legend>
              <Options name="env" value={env} onChange={setEnv} options={ENVS} />
            </fieldset>
            {task === "ognezaschita" && (
              <fieldset>
                <legend className="mb-4 text-xl font-semibold">Есть проект огнезащиты (предел огнестойкости, приведённая толщина металла)?</legend>
                <Options name="fire" value={hasFireProject} onChange={setHasFireProject} options={[["yes", "Да, есть"], ["no", "Нет"], ["unknown", "Не знаю"]]} />
              </fieldset>
            )}
          </div>
        )}
        {step === 3 && (
          <div data-testid="navigator-result">
            <h2 className="text-2xl font-semibold">Предварительный подбор</h2>
            <p className="mt-2 text-graphite/75">Категории материалов для задачи «{TASKS.find(([v]) => v === task)?.[1]}»:</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {analysis.cats.map((c) => (
                <li key={c}>
                  <Link className="btn btn-outline btn-sm" href={href(locale, `/catalog/${c}/`)}>
                    {categories.find((x) => x.slug === c)?.name}
                  </Link>
                </li>
              ))}
            </ul>
            {analysis.reasons.length > 0 && (
              <div className="mt-6 flex gap-3 border-l-4 border-accent bg-paper p-4 text-sm" role="note">
                <AlertTriangle className="mt-0.5 shrink-0 text-accent-ink" size={18} aria-hidden="true" />
                <ul className="space-y-1">
                  {analysis.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
            {analysis.blocked ? (
              <div className="mt-6 border border-line p-6" data-testid="navigator-consult">
                <p className="text-lg font-semibold">Недостаточно данных для рекомендации конкретного материала.</p>
                <p className="mt-2 text-graphite/75">Мы не рекомендуем материал без технических данных. Специалист подберёт систему покрытия по вашему проекту.</p>
                <button type="button" className="btn btn-primary mt-6" onClick={() => toRequest(true)}>
                  Получить консультацию
                </button>
              </div>
            ) : (
              <>
                <p className="mt-6 font-semibold">Материалы-кандидаты из каталога — отметьте для заявки:</p>
                <ul className="mt-4 grid gap-px border border-line bg-line md:grid-cols-2">
                  {analysis.candidates.map((p) => (
                    <li key={p.slug} className="bg-white p-4">
                      <label className="flex cursor-pointer gap-3">
                        <input
                          type="checkbox"
                          className="mt-1 h-5 w-5 accent-graphite"
                          checked={picked.includes(p.slug)}
                          onChange={(e) => setPicked(e.target.checked ? [...picked, p.slug] : picked.filter((x) => x !== p.slug))}
                        />
                        <span>
                          <span className="block font-medium">{p.name}</span>
                          <span className="mono text-xs text-steel">
                            {p.typeLabel} · {p.consumption?.raw ?? "норма — по проекту"}
                          </span>
                        </span>
                      </label>
                      <Link className="link mt-2 ml-8 inline-block text-xs" href={href(locale, `/products/${p.slug}/`)}>
                        Карточка товара
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-steel">Кандидаты отобраны по назначению из описаний товаров. Совместимость и система покрытия подтверждаются специалистом.</p>
              </>
            )}
          </div>
        )}
        {step === 4 && (
          <div>
            <h2 className="text-2xl font-semibold">Расчёт расхода или консультация</h2>
            <div className="mt-6 grid gap-px border border-line bg-line md:grid-cols-2">
              <div className="bg-white p-6">
                <p className="font-semibold">Рассчитать расход</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {(picked.length ? analysis.candidates.filter((p) => picked.includes(p.slug)) : analysis.candidates.slice(0, 3)).map((p) => (
                    <li key={p.slug}>
                      <Link className="link" href={href(locale, `/calculator/?product=${p.slug}`)} onClick={() => basket.setContext({ objectType: object !== "other" ? object : undefined, task })}>
                        {p.code ?? p.name} — открыть калькулятор
                      </Link>
                    </li>
                  ))}
                  {analysis.blocked && <li className="text-steel">Расчёт без технических данных не выполняется.</li>}
                </ul>
              </div>
              <div className="bg-white p-6">
                <p className="font-semibold">Консультация специалиста</p>
                <p className="mt-3 text-sm text-graphite/75">Если нет нормы расхода, проекта огнезащиты или условий эксплуатации.</p>
                <button type="button" className="btn btn-outline btn-sm mt-4" onClick={() => toRequest(true)}>
                  Запросить консультацию
                </button>
              </div>
            </div>
          </div>
        )}
        {step === 5 && (
          <div>
            <h2 className="text-2xl font-semibold">Сформировать проектную заявку</h2>
            <p className="mt-3 text-graphite/75">
              В заявку будут перенесены: тип объекта, задача{picked.length ? ` и ${picked.length} выбранных материалов` : ""}. Расчёты из калькулятора добавляются автоматически.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="btn btn-primary" onClick={() => toRequest(false)} data-testid="navigator-to-request">
                Перейти к проектной заявке
              </button>
              <button type="button" className="btn btn-outline" onClick={() => toRequest(true)}>
                Консультация
              </button>
            </div>
          </div>
        )}
        <div className="mt-10 flex justify-between gap-3 border-t border-line pt-6">
          <button type="button" className="btn btn-outline" disabled={step === 0} onClick={() => go(step - 1)}>
            <ArrowLeft size={18} aria-hidden="true" /> Назад
          </button>
          {step < 5 && (
            <button type="button" className="btn btn-dark" disabled={!canNext} onClick={() => go(step + 1)} data-testid="navigator-next">
              Далее <ArrowRight size={18} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
