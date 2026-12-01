import Link from "next/link";
import { dict, href, type Locale } from "@/lib/i18n";

export function CtaBand({ locale, title, text }: { locale: Locale; title?: string; text?: string }) {
  const t = dict(locale);
  return (
    <section className="container-x mt-20" aria-labelledby="cta-band-title">
      <div className="rule-grid-dark grid gap-8 bg-graphite p-8 text-paper md:grid-cols-12 md:p-12">
        <div className="md:col-span-7">
          <p className="eyebrow mb-4 text-steel-2">Проектная поставка</p>
          <h2 id="cta-band-title" className="text-h2 font-semibold">
            {title ?? "Пришлите объём работ — подготовим коммерческое предложение под ваш объект"}
          </h2>
          <p className="mt-4 max-w-xl text-paper/75">
            {text ?? "Достаточно имени и телефона. Спецификацию, площади и сроки можно приложить сразу или уточнить с менеджером."}
          </p>
        </div>
        <div className="flex flex-col justify-end gap-3 md:col-span-5">
          <Link href={href(locale, "/request/")} className="btn btn-primary">
            {t.ctaQuoteLong}
          </Link>
          <Link href={href(locale, "/calculator/")} className="btn btn-outline-light">
            {t.ctaCalcShort}
          </Link>
          <Link href={href(locale, "/request/?type=consultation")} className="btn btn-outline-light">
            {t.ctaConsult}
          </Link>
        </div>
      </div>
    </section>
  );
}
