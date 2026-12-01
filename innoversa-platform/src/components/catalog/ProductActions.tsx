"use client";
import Link from "next/link";
import { useState } from "react";
import { Calculator, Check, FilePlus2, MessageSquare, Receipt } from "lucide-react";
import { basket } from "@/lib/client/request-basket";
import { track } from "@/lib/client/tracking";
import { href, type Locale } from "@/lib/i18n";

export function ProductActions({ locale, slug, name }: { locale: Locale; slug: string; name: string }) {
  const [added, setAdded] = useState(false);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Link href={href(locale, `/calculator/?product=${slug}`)} className="btn btn-dark" onClick={() => track("calculator_started", { productSlug: slug })}>
        <Calculator size={18} aria-hidden="true" /> Рассчитать расход
      </Link>
      <button
        type="button"
        className="btn btn-outline"
        data-testid="add-to-request"
        onClick={() => {
          basket.addMaterial({ slug, name, quantity: "" });
          track("material_selected", { productSlug: slug });
          setAdded(true);
        }}
      >
        {added ? <Check size={18} aria-hidden="true" /> : <FilePlus2 size={18} aria-hidden="true" />}
        {added ? "Добавлено в заявку" : "Добавить в проектную заявку"}
      </button>
      <Link href={href(locale, `/request/?product=${slug}&from=product`)} className="btn btn-primary" onClick={() => track("quote_requested", { productSlug: slug })}>
        <Receipt size={18} aria-hidden="true" /> Запросить стоимость
      </Link>
      <Link
        href={href(locale, `/request/?type=consultation&product=${slug}&from=product`)}
        className="btn btn-outline"
        onClick={() => track("consultation_requested", { productSlug: slug })}
      >
        <MessageSquare size={18} aria-hidden="true" /> Получить консультацию
      </Link>
    </div>
  );
}
