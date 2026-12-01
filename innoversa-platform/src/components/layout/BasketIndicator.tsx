"use client";
import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { useBasket } from "@/lib/client/request-basket";
import { href, type Locale } from "@/lib/i18n";

/** Shows how many items are collected for the project request (not a shopping cart). */
export function BasketIndicator({ locale }: { locale: Locale }) {
  const b = useBasket();
  const n = b.materials.length + b.calculations.length;
  return (
    <Link
      href={href(locale, "/request/")}
      className="relative flex h-11 w-11 items-center justify-center border border-line hover:border-graphite"
      aria-label={`Проектная заявка: ${n} позиций`}
      title="Проектная заявка"
    >
      <ClipboardList size={19} aria-hidden="true" />
      {n > 0 && (
        <span className="mono absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center bg-accent px-1 text-[11px] font-medium text-graphite" data-testid="basket-count">
          {n}
        </span>
      )}
    </Link>
  );
}
