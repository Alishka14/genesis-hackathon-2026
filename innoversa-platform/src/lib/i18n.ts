export const LOCALES = ["ru", "kz"] as const;
export type Locale = (typeof LOCALES)[number];
export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);

/** URL segment → BCP-47 for hreflang / <html lang>. Kazakh is `kk`. */
export const HREFLANG: Record<Locale, string> = { ru: "ru-KZ", kz: "kk-KZ" };
export const HTML_LANG: Record<Locale, string> = { ru: "ru", kz: "kk" };

export const href = (locale: Locale, path: string) => `/${locale}${path.startsWith("/") ? path : `/${path}`}`;

/**
 * UI dictionary. Kazakh strings are a DRAFT translation prepared for the demo
 * and must be reviewed by a native speaker before production indexing.
 * Catalog and technical content are published in Russian; Kazakh pages show
 * a notice instead of machine-translated technical data.
 */
const ru = {
  ctaQuote: "Запросить КП",
  ctaQuoteLong: "Получить коммерческое предложение",
  ctaCalc: "Рассчитать расход материалов",
  ctaCalcShort: "Рассчитать расход",
  ctaPick: "Подобрать материалы",
  ctaUpload: "Загрузить спецификацию",
  ctaDiscuss: "Обсудить проект",
  ctaConsult: "Получить консультацию",
  heroTitle: "Комплектация строительных объектов промышленными материалами",
  heroSub: "Подбор и поставка материалов под проектную документацию, объём работ и согласованные сроки вашего объекта.",
  heroNote: "Работаем под конкретный проект: договор, согласованные сроки, доставка на объект.",
  skip: "Перейти к содержанию",
  menu: "Меню",
  demoBanner: "Демонстрационная версия. Заявки и аналитика — тестовые, данные не передаются компании.",
  contentInRu: "",
  breadcrumbsHome: "Главная",
  footerTagline: "Подбор, комплектация и поставка строительных и промышленных материалов под требования вашего объекта.",
  privacy: "Политика конфиденциальности",
  knowledge: "База знаний",
  docs: "Техническая документация",
  manufacturers: "Производители",
  navigator: "Подбор материалов",
  request: "Проектная заявка",
};
type Dict = typeof ru;
const kz: Dict = {
  ctaQuote: "КҰ сұрау",
  ctaQuoteLong: "Коммерциялық ұсыныс алу",
  ctaCalc: "Материал шығынын есептеу",
  ctaCalcShort: "Шығынды есептеу",
  ctaPick: "Материалдарды таңдау",
  ctaUpload: "Спецификацияны жүктеу",
  ctaDiscuss: "Жобаны талқылау",
  ctaConsult: "Кеңес алу",
  heroTitle: "Құрылыс нысандарын өнеркәсіптік материалдармен жинақтау",
  heroSub: "Нысаныңыздың жобалық құжаттамасына, жұмыс көлеміне және келісілген мерзімдерге сай материалдарды таңдау және жеткізу.",
  heroNote: "Нақты жоба бойынша жұмыс істейміз: шарт, келісілген мерзім, нысанға жеткізу.",
  skip: "Мазмұнға өту",
  menu: "Мәзір",
  demoBanner: "Демонстрациялық нұсқа. Өтінімдер мен аналитика — тестілік, деректер компанияға жіберілмейді.",
  contentInRu: "Техникалық деректер орыс тілінде берілген. Қазақша аударма маманның тексеруінен кейін жарияланады.",
  breadcrumbsHome: "Басты бет",
  footerTagline: "Нысаныңыздың талаптарына сай құрылыс және өнеркәсіптік материалдарды таңдау, жинақтау және жеткізу.",
  privacy: "Құпиялылық саясаты",
  knowledge: "Білім базасы",
  docs: "Техникалық құжаттама",
  manufacturers: "Өндірушілер",
  navigator: "Материалдарды таңдау",
  request: "Жобалық өтінім",
};

export const dict = (locale: Locale): Dict => (locale === "kz" ? kz : ru);
