import Link from "next/link";
import { dict, href, type Locale } from "@/lib/i18n";
import { COMPANY } from "@/lib/site";
import { catalog } from "@/lib/catalog/repository";
import { Logo } from "./Logo";
import { AnalyticsOptOut } from "./AnalyticsOptOut";
import { WhatsAppLink } from "../ui/WhatsAppLink";

export function Footer({ locale }: { locale: Locale }) {
  const t = dict(locale);
  const col = "mono mb-4 text-xs uppercase tracking-[0.1em] text-steel-2";
  const a = "text-paper/85 hover:text-accent";
  return (
    <footer className="mt-24 bg-graphite text-paper">
      <div className="container-x grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo href={href(locale, "/")} dark />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-paper/75">{t.footerTagline}</p>
          <div className="mt-6 space-y-1 text-sm">
            <p>
              <a className={`mono ${a}`} href={`tel:${COMPANY.phoneHref}`}>
                {COMPANY.phone}
              </a>
            </p>
            <p>
              <a className={a} href={`mailto:${COMPANY.email}`}>
                {COMPANY.email}
              </a>
            </p>
            <p className="text-paper/75">{COMPANY.address}</p>
            <p className="pt-2">
              <WhatsAppLink className="link text-paper hover:text-accent" />
            </p>
          </div>
        </div>
        <div className="lg:col-span-3">
          <p className={col}>Каталог</p>
          <ul className="space-y-2 text-sm">
            {catalog.categories().map((c) => (
              <li key={c.slug}>
                <Link className={a} href={href(locale, `/catalog/${c.slug}/`)}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-2">
          <p className={col}>Решения</p>
          <ul className="space-y-2 text-sm">
            {catalog.solutions().map((s) => (
              <li key={s.slug}>
                <Link className={a} href={href(locale, `/solutions/${s.slug}/`)}>
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-3">
          <p className={col}>Компания</p>
          <ul className="space-y-2 text-sm">
            {[
              ["/calculator/", "Калькулятор расхода"],
              ["/navigator/", t.navigator],
              ["/request/", t.request],
              ["/specification-assistant/", "Анализ спецификации (демо)"],
              ["/manufacturers/", t.manufacturers],
              ["/documentation/", t.docs],
              ["/knowledge/", t.knowledge],
              ["/about/", "О компании"],
              ["/contacts/", "Контакты"],
              ["/privacy/", t.privacy],
            ].map(([p, l]) => (
              <li key={p}>
                <Link className={a} href={href(locale, p)}>
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line-dark">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-paper/60 md:flex-row md:items-center md:justify-between">
          <p>
            © {COMPANY.foundingYear}–2026 {COMPANY.name}. Демонстрационная версия платформы — не публичный сайт компании.
          </p>
          <AnalyticsOptOut />
        </div>
      </div>
    </footer>
  );
}
