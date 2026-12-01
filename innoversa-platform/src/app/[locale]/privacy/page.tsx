import { Breadcrumbs, Notice, PageHead } from "@/components/ui/primitives";
import { AnalyticsOptOut } from "@/components/layout/AnalyticsOptOut";
import { type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";
import { COMPANY } from "@/lib/site";

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params;
  return pageMetadata({ locale: locale as Locale, path: "/privacy/", title: "Политика конфиденциальности", description: "Какие данные собирает платформа INNOVERSA GROUP, зачем, как долго хранит и как отозвать согласие." });
}
export default async function Privacy({ params }: P) {
  const locale = (await params).locale as Locale;
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: "Политика конфиденциальности", path: "/privacy/" }]} />
      <PageHead eyebrow="Документ" title="Политика конфиденциальности" />
      <div className="container-x max-w-3xl">
        <Notice tone="warn">Черновик для демонстрационной версии. Перед запуском текст проверяется юристом на соответствие Закону РК «О персональных данных и их защите» и утверждается владельцем.</Notice>
        <div className="prose-tech mt-6">
          <h2>1. Оператор</h2>
          <p>{COMPANY.name}, {COMPANY.address}. Контакт по вопросам данных: {COMPANY.email}.</p>
          <h2>2. Какие данные мы получаем</h2>
          <ul>
            <li>Данные заявки, которые вы вводите сами: имя, телефон, при желании — компания, e-mail, город, сведения об объекте, материалы, расчёты, комментарий, сведения о приложенных файлах.</li>
            <li>Анонимные сведения об источнике перехода: UTM-метки, домен ссылающегося сайта, первая страница визита, случайный идентификатор сессии. Они не содержат имени, телефона или IP-адреса.</li>
          </ul>
          <h2>3. Цели</h2>
          <ul>
            <li>Ответ на заявку, расчёт и подготовка коммерческого предложения, заключение договора.</li>
            <li>Понимание, какие каналы приводят целевые обращения (без передачи персональных данных в системы веб-аналитики).</li>
          </ul>
          <h2>4. Минимизация</h2>
          <p>Обязательны только имя, телефон и согласие. Персональные данные не передаются в публичные системы веб-аналитики и сторонним ИИ-сервисам.</p>
          <h2>5. Сроки хранения и удаление</h2>
          <p>Заявки хранятся в течение срока, необходимого для работы с запросом и исполнения договора, и удаляются по истечении согласованного владельцем срока либо по вашему требованию на {COMPANY.email}.</p>
          <h2>6. Отзыв согласия и аналитика</h2>
          <p>Вы можете отозвать согласие, написав нам. Анонимную аналитику источников можно отключить в браузере:</p>
          <div className="not-prose text-sm"><AnalyticsOptOut className="link text-left" /></div>
          <h2>7. Демонстрационная версия</h2>
          <p>Эта версия платформы демонстрационная: не вводите реальные персональные данные и не загружайте реальные документы.</p>
        </div>
      </div>
    </>
  );
}
