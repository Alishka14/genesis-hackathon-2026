"use client";
import "@/lib/zod-setup";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Plus, Trash2 } from "lucide-react";
import { basket, useBasket } from "@/lib/client/request-basket";
import { getAttribution, track } from "@/lib/client/tracking";
import { LEAD_ORIGINS, OBJECT_TYPES } from "@/lib/leads/schema";
import type { ClientProduct } from "@/lib/catalog/client-data";
import { href, type Locale } from "@/lib/i18n";
import { FileDrop, type PickedFile } from "./FileDrop";

const formSchema = z.object({
  contactName: z.string().trim().min(2, "Укажите имя").max(100),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{10,20}$/, "Укажите телефон в формате +7 7XX XXX XX XX"),
  company: z.string().trim().max(150),
  email: z.union([z.literal(""), z.string().trim().email("Некорректный e-mail")]),
  city: z.string().trim().max(80),
  objectType: z.string(),
  projectName: z.string().trim().max(150),
  areaM2: z.string().trim().refine((v) => v === "" || (Number(v.replace(",", ".")) > 0 && Number(v.replace(",", ".")) < 1e7), "Площадь — положительное число"),
  deliveryDate: z.string().max(40),
  comment: z.string().max(2000),
  requestType: z.enum(["quote", "consultation", "calculation", "specification"]),
  consent: z.boolean().refine((v) => v, "Необходимо согласие на обработку данных"),
  website: z.string().max(0),
});
type FormValues = z.infer<typeof formSchema>;

type Props = { locale: Locale; products: ClientProduct[]; compact?: boolean; origin?: keyof typeof LEAD_ORIGINS };

export function RequestForm({ locale, products, compact = false, origin }: Props) {
  const params = useSearchParams();
  const b = useBasket();
  const [files, setFiles] = useState<PickedFile[]>([]);
  const [addSlug, setAddSlug] = useState("");
  const [done, setDone] = useState<{ id: string } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const typeParam = params.get("type");
  const from = params.get("from");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      contactName: "",
      phone: "",
      company: "",
      email: "",
      city: "",
      objectType: "",
      projectName: "",
      areaM2: "",
      deliveryDate: "",
      comment: "",
      requestType: typeParam === "consultation" ? "consultation" : "quote",
      consent: false,
      website: "",
    },
  });

  // Carry calculator/navigator context into the form (§10: all parameters are transferred).
  useEffect(() => {
    if (b.context.city) setValue("city", b.context.city);
    if (b.context.objectType) setValue("objectType", b.context.objectType);
    if (b.context.deliveryDate) setValue("deliveryDate", b.context.deliveryDate);
    const area = Math.max(0, ...b.calculations.map((c) => c.areaM2));
    if (area) setValue("areaM2", String(area));
  }, [b.context.city, b.context.objectType, b.context.deliveryDate, b.calculations, setValue]);

  useEffect(() => {
    const p = params.get("product");
    const prod = products.find((x) => x.slug === p);
    if (prod) basket.addMaterial({ slug: prod.slug, name: prod.name, quantity: "" });
  }, [params, products]);

  async function onSubmit(v: FormValues) {
    setServerError(null);
    const resolvedOrigin: keyof typeof LEAD_ORIGINS =
      origin ?? (files.length ? "specification" : from === "calculator" || b.calculations.length ? "calculator" : from === "navigator" ? "navigator" : from === "product" ? "product_page" : v.requestType === "consultation" ? "consultation" : "quote_form");
    const payload = {
      ...v,
      areaM2: v.areaM2 ? Number(v.areaM2.replace(",", ".")) : undefined,
      objectType: v.objectType || undefined,
      requestType: files.length && v.requestType === "quote" ? "specification" : v.requestType,
      origin: resolvedOrigin,
      materials: b.materials,
      calculations: b.calculations,
      files: files.map((f) => ({ name: f.name, size: f.size, type: f.type })),
      attribution: getAttribution(),
    };
    try {
      const res = await fetch("/api/leads/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error ?? "Не удалось отправить заявку");
        return;
      }
      track(v.requestType === "consultation" ? "consultation_requested" : "quote_requested");
      track("lead_submitted", { leadTier: data.tier });
      basket.clear();
      setFiles([]);
      reset();
      setDone({ id: data.id });
    } catch {
      setServerError("Сеть недоступна. Позвоните нам или попробуйте ещё раз.");
    }
  }

  if (done)
    return (
      <div className="border border-graphite bg-white p-8" role="status" data-testid="lead-success">
        <CheckCircle2 className="text-ok" size={32} aria-hidden="true" />
        <h3 className="mt-4 text-2xl font-semibold">Заявка {done.id} принята</h3>
        <p className="mt-3 max-w-xl text-graphite/80">
          Демонстрационная версия: заявка сохранена локально и видна в панели владельца. В рабочей версии менеджер свяжется с вами в рабочее время.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={href(locale, "/catalog/")} className="btn btn-outline">
            Вернуться в каталог
          </Link>
          <button type="button" className="btn btn-dark" onClick={() => setDone(null)}>
            Новая заявка
          </button>
        </div>
      </div>
    );

  const err = (k: keyof FormValues) =>
    errors[k] ? (
      <p className="field-error" id={`err-${k}`}>
        {errors[k]?.message as string}
      </p>
    ) : null;
  const aria = (k: keyof FormValues) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `err-${k}` : undefined });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="border border-graphite bg-white" data-testid="request-form">
      <div className="grid gap-5 p-5 md:grid-cols-2 md:p-8">
        <div className="md:col-span-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Тип обращения">
          {[
            ["quote", "Коммерческое предложение"],
            ["consultation", "Консультация"],
          ].map(([v, l]) => (
            <label key={v} className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-line px-4 has-[:checked]:border-graphite has-[:checked]:bg-graphite has-[:checked]:text-paper">
              <input type="radio" value={v} {...register("requestType")} className="sr-only" />
              <span className="text-sm font-medium">{l}</span>
            </label>
          ))}
        </div>
        <div>
          <label className="field-label" htmlFor="f-name">
            Имя контактного лица *
          </label>
          <input id="f-name" className="field" autoComplete="name" {...register("contactName")} {...aria("contactName")} />
          {err("contactName")}
        </div>
        <div>
          <label className="field-label" htmlFor="f-phone">
            Телефон *
          </label>
          <input id="f-phone" className="field mono" type="tel" autoComplete="tel" placeholder="+7 7__ ___ __ __" {...register("phone")} {...aria("phone")} />
          {err("phone")}
        </div>
        <div>
          <label className="field-label" htmlFor="f-company">
            Компания
          </label>
          <input id="f-company" className="field" autoComplete="organization" {...register("company")} />
        </div>
        <div>
          <label className="field-label" htmlFor="f-email">
            E-mail
          </label>
          <input id="f-email" className="field" type="email" autoComplete="email" {...register("email")} {...aria("email")} />
          {err("email")}
        </div>
        {!compact && (
          <>
            <div>
              <label className="field-label" htmlFor="f-city">
                Город объекта
              </label>
              <input id="f-city" className="field" autoComplete="address-level2" {...register("city")} />
            </div>
            <div>
              <label className="field-label" htmlFor="f-object">
                Тип объекта
              </label>
              <select id="f-object" className="field" {...register("objectType")}>
                <option value="">Не выбран</option>
                {Object.entries(OBJECT_TYPES).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="f-project">
                Наименование проекта
              </label>
              <input id="f-project" className="field" {...register("projectName")} />
            </div>
            <div>
              <label className="field-label" htmlFor="f-area">
                Площадь поверхности, м²
              </label>
              <input id="f-area" className="field mono" inputMode="decimal" {...register("areaM2")} {...aria("areaM2")} />
              {err("areaM2")}
            </div>
            <div>
              <label className="field-label" htmlFor="f-date">
                Желаемый срок поставки
              </label>
              <input id="f-date" type="month" className="field" {...register("deliveryDate")} />
            </div>
          </>
        )}
        <div className={compact ? "md:col-span-2" : ""}>
          <label className="field-label" htmlFor="f-comment">
            {compact ? "Кратко о задаче" : "Комментарий"}
          </label>
          <textarea id="f-comment" rows={compact ? 3 : 4} className="field" placeholder="Объект, материалы, объёмы, требования проекта" {...register("comment")} />
        </div>
      </div>

      {!compact && (
        <div className="border-t border-line p-5 md:p-8">
          <h3 className="eyebrow mb-4">Материалы и расчёты в заявке</h3>
          {b.materials.length === 0 && b.calculations.length === 0 && <p className="mb-4 text-sm text-steel">Пока пусто. Добавьте материал из списка, из каталога или из калькулятора.</p>}
          {b.materials.length > 0 && (
            <ul className="mb-4 divide-y divide-line border border-line" data-testid="basket-materials">
              {b.materials.map((m, i) => (
                <li key={(m.slug ?? m.name) + i} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
                  <span className="min-w-0 flex-1 font-medium">{m.name}</span>
                  <input className="field mono max-w-40 min-h-10 py-1 text-sm" aria-label={`Количество: ${m.name}`} placeholder="кол-во" value={m.quantity} onChange={(e) => basket.updateQuantity(i, e.target.value)} />
                  <button type="button" className="flex h-10 w-10 items-center justify-center hover:bg-paper" aria-label={`Удалить ${m.name}`} onClick={() => basket.removeMaterial(i)}>
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {b.calculations.length > 0 && (
            <ul className="mb-4 space-y-2" data-testid="basket-calculations">
              {b.calculations.map((c, i) => (
                <li key={i} className="flex items-start justify-between gap-3 bg-paper p-4 text-sm">
                  <div>
                    <p className="font-medium">Расчёт: {c.productName}</p>
                    <p className="mono mt-1 text-xs text-steel">
                      {c.areaM2} м² · норма {c.rate} {c.rateUnit === "kg" ? "кг" : "л"}/м²
                      {c.layers ? ` · ${c.layers} сл.` : ""}
                      {c.thicknessMm ? ` · ${c.thicknessMm} мм` : ""} · запас {c.reservePercent}% →{" "}
                      <strong className="text-graphite">
                        {c.withReserve} {c.rateUnit === "kg" ? "кг" : "л"}
                      </strong>
                      {c.packages ? ` · ${c.packages} уп.` : ""}
                      {c.manualRate ? " · норма введена вручную" : ""}
                    </p>
                  </div>
                  <button type="button" className="flex h-9 w-9 shrink-0 items-center justify-center hover:bg-white" aria-label="Удалить расчёт" onClick={() => basket.removeCalculation(i)}>
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="f-add">
              Добавить материал
            </label>
            <select id="f-add" className="field" value={addSlug} onChange={(e) => setAddSlug(e.target.value)}>
              <option value="">Выберите материал из каталога…</option>
              {products.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-outline shrink-0"
              disabled={!addSlug}
              onClick={() => {
                const p = products.find((x) => x.slug === addSlug);
                if (p) {
                  basket.addMaterial({ slug: p.slug, name: p.name, quantity: "" });
                  track("material_selected", { productSlug: p.slug });
                }
                setAddSlug("");
              }}
            >
              <Plus size={16} aria-hidden="true" /> Добавить
            </button>
          </div>
          <Link href={href(locale, "/calculator/")} className="link mt-3 inline-block text-sm">
            Рассчитать расход и добавить к заявке →
          </Link>
        </div>
      )}

      {!compact && (
        <div className="border-t border-line p-5 md:p-8" id="files">
          <h3 className="eyebrow mb-4">Спецификация проекта</h3>
          <FileDrop files={files} onChange={setFiles} />
        </div>
      )}

      <div className="border-t border-line bg-paper p-5 md:p-8">
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label htmlFor="f-website">Не заполняйте это поле</label>
          <input id="f-website" tabIndex={-1} autoComplete="off" {...register("website")} />
        </div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 h-5 w-5 accent-graphite" {...register("consent")} {...aria("consent")} />
          <span>
            Согласен(на) на обработку персональных данных для ответа на заявку в соответствии с{" "}
            <Link href={href(locale, "/privacy/")} className="link" target="_blank">
              политикой конфиденциальности
            </Link>
            . *
          </span>
        </label>
        {err("consent")}
        {serverError && (
          <p className="mt-3 text-sm text-danger" role="alert">
            {serverError}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? "Отправка…" : "Отправить проектную заявку"}
          </button>
          <p className="text-xs text-steel">* — обязательные поля. Остальное можно уточнить по телефону.</p>
        </div>
      </div>
    </form>
  );
}
