import Link from "next/link";
import { Menu, Phone } from "lucide-react";
import { dict, href, type Locale } from "@/lib/i18n";
import { COMPANY, NAV } from "@/lib/site";
import { Logo } from "./Logo";
import { LocaleSwitch } from "./LocaleSwitch";
import { BasketIndicator } from "./BasketIndicator";

export function Header({ locale }: { locale: Locale }) {
  const t = dict(locale);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      <div className="container-x flex h-[72px] items-center justify-between gap-4">
        <Logo href={href(locale, "/")} />
        <nav aria-label="Основная навигация" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={href(locale, n.href)} className="px-2.5 py-2 text-[15px] font-medium whitespace-nowrap text-graphite hover:text-accent-ink">
                  {locale === "kz" ? n.kz : n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2 md:gap-4">
          <a href={`tel:${COMPANY.phoneHref}`} className="mono hidden items-center gap-2 text-sm whitespace-nowrap text-graphite hover:text-accent-ink 2xl:flex">
            <Phone size={15} aria-hidden="true" />
            {COMPANY.phone}
          </a>
          <div className="hidden sm:block">
            <LocaleSwitch locale={locale} />
          </div>
          <BasketIndicator locale={locale} />
          <Link href={href(locale, "/request/")} className="btn btn-primary btn-sm hidden sm:inline-flex">
            {t.ctaQuote}
          </Link>
          <details className="group relative xl:hidden">
            <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center border border-graphite" aria-label={t.menu}>
              <Menu size={20} aria-hidden="true" />
            </summary>
            <div className="fixed inset-x-0 top-[72px] z-50 max-h-[calc(100dvh-72px)] overflow-y-auto border-b border-line bg-paper shadow-lg">
              <nav aria-label="Мобильная навигация" className="container-x py-4">
                <ul className="divide-y divide-line">
                  {[...NAV, { href: "/navigator/", label: t.navigator, kz: t.navigator }, { href: "/knowledge/", label: t.knowledge, kz: t.knowledge }].map((n) => (
                    <li key={n.href}>
                      <Link href={href(locale, n.href)} className="flex min-h-12 items-center text-lg font-medium">
                        {locale === "kz" ? n.kz : n.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-col gap-3">
                  <Link href={href(locale, "/request/")} className="btn btn-primary">
                    {t.ctaQuoteLong}
                  </Link>
                  <a href={`tel:${COMPANY.phoneHref}`} className="btn btn-outline mono">
                    {COMPANY.phone}
                  </a>
                  <LocaleSwitch locale={locale} />
                </div>
              </nav>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
