/** Company facts below are taken from the current public site (innoversagroup.kz, retrieved 2026-12-01). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const IS_PRODUCTION = process.env.SITE_ENV === "production";

export const COMPANY = {
  name: "INNOVERSA GROUP",
  product: "Project Supply Platform",
  foundingYear: 2022,
  phone: "+7 (778) 999-87-01",
  phoneHref: "+77789998701",
  // Shown on the current site twice; whether WhatsApp is active must be confirmed by the owner.
  whatsapp: "77789998701",
  email: "innoversa.group@yandex.kz",
  city: "Астана",
  address: "Проспект Тауелсиздик, 47а, Астана, Казахстан",
  addressSource: "Проспект Тауелсиздик, 47а (Юго-Восток, правая сторона), Астана — страница «Контакты»",
  hours: "Пн–Вс 09:00–18:00 (по данным текущего сайта)",
  currentSite: "https://innoversagroup.kz/",
} as const;

export const NAV = [
  { href: "/catalog/", label: "Каталог", kz: "Каталог" },
  { href: "/solutions/", label: "Решения", kz: "Шешімдер" },
  { href: "/industries/", label: "Отрасли", kz: "Салалар" },
  { href: "/calculator/", label: "Калькулятор", kz: "Калькулятор" },
  { href: "/about/", label: "О компании", kz: "Компания туралы" },
  { href: "/contacts/", label: "Контакты", kz: "Байланыс" },
] as const;

export const PRICE_NOTE = "Стоимость рассчитывается индивидуально под объём и требования проекта.";
