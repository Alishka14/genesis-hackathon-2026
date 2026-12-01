"use client";
import { useSearchParams } from "next/navigation";
import { CalculatorApp } from "./CalculatorApp";
import type { ClientProduct } from "@/lib/catalog/client-data";
import type { Locale } from "@/lib/i18n";

/** Reads ?product= so product pages can deep-link into a pre-filled calculator. */
export function CalculatorFromQuery(props: { locale: Locale; products: ClientProduct[]; categories: Array<{ slug: string; name: string }> }) {
  const sp = useSearchParams();
  const product = sp.get("product") ?? undefined;
  return <CalculatorApp key={product ?? "none"} {...props} initialProduct={product} />;
}
