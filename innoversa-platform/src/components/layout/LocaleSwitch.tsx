"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, type Locale } from "@/lib/i18n";

export function LocaleSwitch({ locale, dark = false }: { locale: Locale; dark?: boolean }) {
  const pathname = usePathname() || `/${locale}/`;
  const rest = pathname.replace(/^\/(ru|kz)(?=\/|$)/, "") || "/";
  return (
    <div className="mono flex items-center text-xs" aria-label="Язык / Тіл">
      {LOCALES.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span className={dark ? "px-1 text-steel" : "px-1 text-steel-2"}>/</span>}
          <Link
            href={`/${l}${rest}`}
            hrefLang={l === "kz" ? "kk" : "ru"}
            aria-current={l === locale ? "true" : undefined}
            className={`px-1 py-2 uppercase ${l === locale ? (dark ? "text-paper" : "text-graphite") + " font-medium underline underline-offset-4" : dark ? "text-steel-2 hover:text-paper" : "text-steel hover:text-graphite"}`}
          >
            {l === "kz" ? "KZ" : "RU"}
          </Link>
        </span>
      ))}
    </div>
  );
}
