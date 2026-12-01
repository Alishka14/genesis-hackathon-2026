import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, FileSpreadsheet, Mail, MapPin, Phone } from "lucide-react";
import { HeroGraphic } from "@/components/home/HeroGraphic";
import { CalculatorApp } from "@/components/calculator/CalculatorApp";
import { RequestForm } from "@/components/forms/RequestForm";
import { ProductCard } from "@/components/catalog/ProductCard";
import { JsonLd, SectionTitle } from "@/components/ui/primitives";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { catalog } from "@/lib/catalog/repository";
import { clientCategories, clientProducts } from "@/lib/catalog/client-data";
import { dict, href, isLocale, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";
import { faqLd, webPageLd } from "@/lib/seo/jsonld";
import { COMPANY } from "@/lib/site";

type P = { params: Promise<{ locale: string }> };

const TITLE = "Поставка ЛКМ и промышленных покрытий под проект — Астана, Казахстан";
const DESC =
  "INNOVERSA GROUP: подбор, комплектация и поставка огнезащитных, антикоррозионных и полимерных покрытий под строительный объект. Расчёт расхода, проектная заявка, коммерческое предложение.";

export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  return pageMetadata({
    locale: locale as Locale,
    path: "/",
    title: locale === "kz" ? "INNOVERSA GROUP — құрылыс нысандарына материалдар жеткізу" : `${TITLE} | INNOVERSA GROUP`,
    absoluteTitle: true,
    description: DESC,
  });
}

const STEPS = [
  ["Заявка", "Объект, материалы или задача, объёмы, сроки. Можно приложить спецификацию."],
  ["Подбор", "Подбираем материалы и систему покрытия под требования проекта."],
  ["Расчёт", "Считаем количество с технологическим запасом и фасовкой."],
  ["КП", "Готовим коммерческое предложение под объём и сроки."],
  ["Договор", "Заключаем договор и согласуем график поставки."],
  ["Поставка", "Организуем доставку материалов на объект."],
];

export default async function Home({ params }: P) {
  const { locale: l } = await params;
  if (!isLocale(l)) return null;
  const locale = l;
  const t = dict(locale);
  const featured = ["politaks-99ep-2", "politaks-44ep-2zn", "politaks-33ep-2sv", "protherma-o"].map((s) => catalog.product(s)!);
  const faq = catalog.faq();

  return (
    <>
      {/* HERO */}
      <section className="rule-grid-dark relative overflow-hidden bg-graphite text-paper">
        <div className="container-x grid gap-10 pt-14 pb-16 md:pt-20 lg:grid-cols-12 lg:gap-8 lg:pb-24">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-6 text-steel-2">
              <span className="text-accent">●</span> Проектные поставки · Астана · Казахстан
            </p>
            <h1 className="text-display font-semibold">{t.heroTitle}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-paper/80 md:text-xl">{t.heroSub}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href={href(locale, "/calculator/")} className="btn btn-primary">
                {t.ctaCalc}
              </Link>
              <Link href={href(locale, "/request/")} className="btn btn-outline-light">
                {t.ctaQuoteLong}
              </Link>
            </div>
            <ul className="mono mt-12 grid max-w-2xl grid-cols-1 gap-px bg-line-dark text-xs sm:grid-cols-3">
              {["Работаем под конкретный объект", "Договор и согласованные сроки", "Доставка материалов на объект"].map((x, i) => (
                <li key={x} className="bg-graphite p-4 text-paper/85">
                  <span className="text-accent">0{i + 1}</span>
                  <br />
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5 lg:pt-6">
            <HeroGraphic />
          </div>
        </div>
      </section>

      {/* PROJECT MODEL STATEMENT */}
      <section className="border-b border-line bg-white">
        <div className="container-x grid gap-6 py-8 md:grid-cols-12 md:items-center">
          <p className="eyebrow md:col-span-3">Модель работы</p>
          <p className="text-lg leading-relaxed md:col-span-9">
            Мы не интернет-магазин и не держим склад: материалы подбираются и заказываются <strong>под ваш проект</strong> — по проектной документации, объёму работ и
            графику строительства. Стоимость рассчитывается индивидуально.
          </p>
        </div>
      </section>

      <div className="container-x mt-20 space-y-24">
        {/* 1. Solutions by object type */}
        <section>
          <SectionTitle index="01" eyebrow="Решения по типам объектов" title="Комплектация под тип строительного объекта" lead="Для каждого типа объекта — типовые зоны, задачи и исходные данные, которые нужны для подбора и расчёта." />
          <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {catalog.solutions().map((s, i) => (
              <li key={s.slug} className="group relative bg-white p-6 hover:bg-paper">
                <p className="mono text-xs text-steel">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-6 text-xl font-semibold">
                  <Link href={href(locale, `/solutions/${s.slug}/`)} className="after:absolute after:inset-0">
                    {s.name}
                  </Link>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-graphite/75">{s.lead}</p>
                <ArrowRight className="mt-6 text-accent-ink transition-transform group-hover:translate-x-1" size={20} aria-hidden="true" />
              </li>
            ))}
          </ul>
        </section>

        {/* 2. Categories */}
        <section>
          <SectionTitle
            index="02"
            eyebrow="Категории продукции"
            title="Основные категории материалов"
            lead="Каталог построен на подтверждённых данных действующего сайта компании; источник указан на каждой карточке."
            action={
              <Link href={href(locale, "/catalog/")} className="btn btn-outline btn-sm">
                Весь каталог <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
          />
          <ul className="grid gap-px border border-line bg-line md:grid-cols-3">
            {catalog.categories().map((c) => (
              <li key={c.slug} className="relative bg-white p-6 hover:bg-paper">
                <h3 className="text-lg font-semibold">
                  <Link href={href(locale, `/catalog/${c.slug}/`)} className="after:absolute after:inset-0">
                    {c.name}
                  </Link>
                </h3>
                <p className="mt-2 text-sm text-graphite/75">{c.short}</p>
                <p className="mono mt-4 text-xs text-steel">{catalog.productsInCategory(c.slug).length} поз. в демо-каталоге</p>
              </li>
            ))}
          </ul>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.slug} p={p} locale={locale} />
            ))}
          </div>
        </section>

        {/* 3. Calculator */}
        <section id="calculator">
          <SectionTitle index="03" eyebrow="Калькулятор расхода" title="Рассчитайте количество материала для объекта" lead="Нормы расхода подставляются из данных товара. Результат можно сразу добавить в проектную заявку." />
          <CalculatorApp locale={locale} products={clientProducts()} categories={clientCategories()} initialProduct="politaks-22ep-2s" />
        </section>

        {/* 4 + 5. Navigator & specification */}
        <section className="grid gap-px border border-line bg-line lg:grid-cols-2">
          <div className="bg-white p-8 md:p-10">
            <p className="eyebrow eyebrow-accent">04 · Подбор материалов под проект</p>
            <h2 className="text-h2 mt-4 font-semibold">Навигатор: объект → задача → категории материалов</h2>
            <p className="mt-4 text-graphite/75">Шесть шагов от типа объекта до проектной заявки. Если данных недостаточно, навигатор не рекомендует материал, а предлагает консультацию.</p>
            <ol className="mono mt-6 space-y-2 text-sm">
              {["Тип объекта", "Задача", "Поверхность и условия", "Категории материалов", "Расчёт или консультация", "Проектная заявка"].map((s, i) => (
                <li key={s} className="flex gap-3 border-t border-line pt-2">
                  <span className="text-accent-ink">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <Link href={href(locale, "/navigator/")} className="btn btn-dark mt-8">
              {t.ctaPick}
            </Link>
          </div>
          <div className="bg-white p-8 md:p-10">
            <p className="eyebrow eyebrow-accent">05 · Загрузка спецификации</p>
            <h2 className="text-h2 mt-4 font-semibold">Приложите спецификацию — мы сопоставим её с каталогом</h2>
            <p className="mt-4 text-graphite/75">PDF, XLSX, CSV, DOCX или фото ведомости. Менеджер выделит позиции, количества и недостающие данные и подготовит КП.</p>
            <FileSpreadsheet className="mt-6 text-steel" size={40} aria-hidden="true" />
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={href(locale, "/request/#files")} className="btn btn-dark">
                {t.ctaUpload}
              </Link>
              <Link href={href(locale, "/specification-assistant/")} className="btn btn-outline">
                Демо: анализ спецификации
              </Link>
            </div>
          </div>
        </section>

        {/* 6. How we work */}
        <section>
          <SectionTitle index="06" eyebrow="Принцип работы" title="От запроса до поставки на объект" />
          <ol className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-6">
            {STEPS.map(([h, d], i) => (
              <li key={h} className="bg-white p-6">
                <p className="mono text-3xl text-accent-ink">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-6 font-semibold">{h}</h3>
                <p className="mt-2 text-sm text-graphite/75">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 7. Manufacturers */}
        <section>
          <SectionTitle index="07" eyebrow="Производители" title="Материалы подтверждённых производителей" lead="В демо показаны производители, товары которых опубликованы на текущем сайте компании." />
          <ul className="grid gap-px border border-line bg-line md:grid-cols-2">
            {catalog.manufacturers().map((m) => (
              <li key={m.slug} className="relative bg-white p-8">
                <p className="text-3xl font-semibold tracking-tight">{m.name}</p>
                <p className="mt-3 text-sm text-graphite/75">{m.relationship}</p>
                <p className="mono mt-4 text-xs text-steel">{catalog.productsByManufacturer(m.slug).length} поз. в демо-каталоге</p>
                <Link href={href(locale, `/manufacturers/${m.slug}/`)} className="link mt-4 inline-block text-sm after:absolute after:inset-0">
                  Материалы {m.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 8. Documentation */}
        <section>
          <SectionTitle
            index="08"
            eyebrow="Технические материалы"
            title="Документация и ответы на технические вопросы"
            action={
              <div className="flex flex-wrap gap-3">
                <Link href={href(locale, "/knowledge/")} className="btn btn-outline btn-sm">
                  База знаний
                </Link>
                <Link href={href(locale, "/documentation/")} className="btn btn-outline btn-sm">
                  Техническая документация
                </Link>
              </div>
            }
          />
          <ul className="grid gap-px border border-line bg-line md:grid-cols-2 lg:grid-cols-4">
            {catalog
              .articles()
              .slice(0, 4)
              .map((a) => (
                <li key={a.slug} className="relative bg-white p-6 hover:bg-paper">
                  <p className="eyebrow">Вопрос</p>
                  <h3 className="mt-3 font-semibold leading-snug">
                    <Link href={href(locale, `/knowledge/${a.slug}/`)} className="after:absolute after:inset-0">
                      {a.title}
                    </Link>
                  </h3>
                  <p className="mt-3 line-clamp-4 text-sm text-graphite/75">{a.answer}</p>
                </li>
              ))}
          </ul>
        </section>

        {/* 9. FAQ */}
        <section>
          <SectionTitle index="09" eyebrow="Вопросы и ответы" title="Часто задаваемые вопросы" />
          <div className="divide-y divide-line border-y border-graphite">
            {faq.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium">
                  <h3>{f.q}</h3>
                  <span className="mono text-2xl text-accent-ink transition-transform group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-3xl leading-relaxed text-graphite/80">{f.a}</p>
              </details>
            ))}
          </div>
          <JsonLd data={faqLd(faq)} />
        </section>

        {/* 10 + 11. Request + contacts */}
        <section id="request" className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow eyebrow-accent">10 · Проектная заявка</p>
            <h2 className="text-h2 mt-4 font-semibold">Обсудим ваш проект</h2>
            <p className="mt-4 text-graphite/75">Достаточно имени и телефона. Полная форма с материалами, расчётами и спецификацией — в центре проектных заявок.</p>
            <div className="mt-8 border-t border-graphite pt-6">
              <p className="eyebrow">11 · Контакты</p>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex gap-3">
                  <Phone size={18} aria-hidden="true" className="text-steel" />
                  <a href={`tel:${COMPANY.phoneHref}`} className="mono link">
                    {COMPANY.phone}
                  </a>
                </li>
                <li className="flex gap-3">
                  <Mail size={18} aria-hidden="true" className="text-steel" />
                  <a href={`mailto:${COMPANY.email}`} className="link">
                    {COMPANY.email}
                  </a>
                </li>
                <li className="flex gap-3">
                  <MapPin size={18} aria-hidden="true" className="text-steel" />
                  {COMPANY.address}
                </li>
                <li className="pl-8">
                  <WhatsAppLink className="link" />
                </li>
              </ul>
            </div>
          </div>
          <div className="lg:col-span-8">
            <Suspense>
              <RequestForm locale={locale} products={clientProducts()} compact origin="quote_form" />
            </Suspense>
          </div>
        </section>
      </div>
      <JsonLd data={webPageLd(locale, "/", TITLE, DESC)} />
    </>
  );
}
