"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bot, CheckCircle2, CircleHelp, Shuffle } from "lucide-react";
import { DEMO_SPECIFICATION, parseLine, type ParsedLine, type SpecProduct } from "@/lib/spec-parser";
import { basket } from "@/lib/client/request-basket";
import { track } from "@/lib/client/tracking";
import { href, type Locale } from "@/lib/i18n";

export function SpecAssistant({ locale, products }: { locale: Locale; products: SpecProduct[] }) {
  const router = useRouter();
  const [text, setText] = useState(DEMO_SPECIFICATION);
  const [rows, setRows] = useState<ParsedLine[] | null>(null);
  const [busy, setBusy] = useState(false);

  function analyze() {
    setBusy(true);
    track("specification_selected", { fileCount: 1 });
    // Simulated processing delay so the demo reads as a step; logic is local and deterministic.
    setTimeout(() => {
      setRows(
        text
          .split("\n")
          .filter((l) => /^\s*\d+[.)]/.test(l))
          .map((l) => parseLine(l, products)),
      );
      setBusy(false);
    }, 600);
  }

  function draft() {
    rows?.forEach((r) => {
      const qty = r.quantity !== null && r.unit && r.unit !== "м²" ? `${r.quantity} ${r.unit}` : r.quantity ? `${r.quantity} ${r.unit} (площадь)` : "";
      if (r.match) basket.addMaterial({ slug: r.match.slug, name: r.match.name, quantity: qty });
      else basket.addMaterial({ slug: null, name: `${r.name} (из спецификации, требует подбора)`, quantity: qty });
    });
    router.push(href(locale, "/request/?from=specification"));
  }

  return (
    <div className="grid gap-0 border border-graphite bg-white lg:grid-cols-12">
      <div className="p-5 md:p-8 lg:col-span-5 lg:border-r lg:border-graphite">
        <label htmlFor="spec-text" className="field-label">
          Текст спецификации (заранее подготовленный тестовый пример)
        </label>
        <textarea id="spec-text" className="field mono min-h-80 text-sm" value={text} onChange={(e) => setText(e.target.value)} />
        <p className="field-hint">Не вставляйте документы реальных заказчиков. В демо обработка выполняется локально в браузере.</p>
        <button type="button" className="btn btn-dark mt-5" onClick={analyze} disabled={busy} data-testid="spec-analyze">
          <Bot size={18} aria-hidden="true" />
          {busy ? "Обработка (симуляция)…" : "Проанализировать (симуляция)"}
        </button>
      </div>
      <div className="p-5 md:p-8 lg:col-span-7" aria-live="polite">
        {!rows ? (
          <p className="text-graphite/70">Результат появится здесь: извлечённые позиции, количества, единицы, сопоставление с каталогом, возможные аналоги и недостающие данные.</p>
        ) : (
          <>
            <ul className="space-y-3" data-testid="spec-rows">
              {rows.map((r) => (
                <li key={r.raw} className="border border-line p-4 text-sm">
                  <p className="font-medium">{r.name}</p>
                  <p className="mono mt-1 text-xs text-steel">
                    Количество: {r.quantity ?? "—"} {r.unit ?? ""}
                  </p>
                  {r.match ? (
                    <p className="mt-2 flex items-start gap-2 text-ok">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                      <span>
                        {r.match.kind === "exact" ? "Совпадение по артикулу: " : "Сопоставлено по назначению: "}
                        <Link className="link" href={href(locale, `/products/${r.match.slug}/`)}>
                          {r.match.name}
                        </Link>
                      </span>
                    </p>
                  ) : (
                    <p className="mt-2 flex items-start gap-2 text-warn">
                      <CircleHelp size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                      Точного совпадения в каталоге нет
                    </p>
                  )}
                  {r.analogs.length > 0 && (
                    <div className="mt-2 flex items-start gap-2">
                      <Shuffle size={16} className="mt-0.5 shrink-0 text-steel" aria-hidden="true" />
                      <p>
                        Возможные аналоги/кандидаты (требуют подтверждения специалистом):{" "}
                        {r.analogs.map((a, i) => (
                          <span key={a.slug}>
                            {i > 0 && ", "}
                            <Link className="link" href={href(locale, `/products/${a.slug}/`)}>
                              {a.name}
                            </Link>
                          </span>
                        ))}
                      </p>
                    </div>
                  )}
                  {r.missing.length > 0 && <p className="mt-2 text-xs text-danger">Не хватает: {r.missing.join("; ")}</p>}
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn-primary mt-6" onClick={draft} data-testid="spec-draft">
              Сформировать черновик проектной заявки
            </button>
          </>
        )}
      </div>
    </div>
  );
}
