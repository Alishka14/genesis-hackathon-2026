# INNOVERSA GROUP — Project Supply Platform (демо)

Демонстрационная версия корпоративной B2B-платформы для INNOVERSA GROUP (Астана): проектные поставки строительных и промышленных лакокрасочных материалов под конкретный объект.

> **Статус:** демо для показа владельцу. Закрыто от индексации (`noindex`, `robots.txt: Disallow: /`). Заявки и аналитика сохраняются локально, демо-данные помечены как тестовые. Не размещать на домене компании без отдельного согласования.

Сценарий платформы: поисковый запрос → страница товара или решения → подбор материалов → расчёт расхода → проектная заявка → консультация → КП → договор → поставка.

## Быстрый старт

Требуется Node.js ≥ 22.18.

```bash
cd innoversa-platform
```

```bash
npm ci
```

```bash
npm run build
```

```bash
npm run start
```

Откройте http://localhost:3000 (редирект на `/ru/`). Панель владельца: http://localhost:3000/dashboard/ — демо-код доступа `innoversa-demo` (меняется переменной `DASHBOARD_ACCESS_CODE`, см. `.env.example`).

Режим разработки: `npm run dev`.

## Тесты

```bash
npm test
```

```bash
npm run build && npm run test:e2e
```

Unit-тесты (Vitest): расчёты, атрибуция, квалификация, экспорт, поиск, анализ спецификации. E2E (Playwright): 13 сценариев из ТЗ §29, десктоп и мобильный. Результаты — `docs/TEST-REPORT.md`.

## Что внутри

| Раздел | Путь |
|---|---|
| Главная, каталог, категории, товары, производители | `/ru/`, `/ru/catalog/`, `/ru/products/<slug>/`, `/ru/manufacturers/` |
| Решения по типам объектов и отраслям | `/ru/solutions/`, `/ru/industries/` |
| Калькулятор расхода | `/ru/calculator/` |
| Навигатор подбора материалов | `/ru/navigator/` |
| Центр проектных заявок (загрузка спецификации) | `/ru/request/` |
| Помощник по спецификациям (симуляция) | `/ru/specification-assistant/` |
| Техническая документация, база знаний | `/ru/documentation/`, `/ru/knowledge/` |
| О компании, контакты, политика | `/ru/about/`, `/ru/contacts/`, `/ru/privacy/` |
| Казахская версия интерфейса (черновой перевод) | `/kz/...` |
| Панель владельца | `/dashboard/` |
| SEO/GEO | `/sitemap.xml`, `/robots.txt`, `/llms.txt` (экспериментально) |

Каталог хранится в `src/content/**.json` и валидируется Zod при сборке: новые товары, категории и статьи добавляются без изменения кода.

## Стек

Next.js 16 (App Router, SSG/SSR), React 19, TypeScript, Tailwind CSS 4, Zod 4, React Hook Form, Lucide, Recharts, Vitest, Playwright. Шрифты (Inter, IBM Plex Mono) подключены локально через Fontsource.

## Документация

- [BUSINESS-ANALYSIS](docs/BUSINESS-ANALYSIS.md) — исследование сайта, конкуренты, ограничения
- [PRODUCT-REQUIREMENTS](docs/PRODUCT-REQUIREMENTS.md) — требования и решения
- [ARCHITECTURE](docs/ARCHITECTURE.md) — архитектура демо и production
- [SEO-STRATEGY](docs/SEO-STRATEGY.md) — техническое SEO и семантическое ядро
- [AI-VISIBILITY-STRATEGY](docs/AI-VISIBILITY-STRATEGY.md) — GEO/AEO и мониторинг ИИ-выдачи
- [MIGRATION-PLAN](docs/MIGRATION-PLAN.md) — переход с Satu.kz, карта URL
- [SECURITY](docs/SECURITY.md) — безопасность и персональные данные
- [DATA-SOURCES](docs/DATA-SOURCES.md) — происхождение данных каждого товара
- [TEST-REPORT](docs/TEST-REPORT.md) — фактические результаты тестов и Lighthouse
- [DEMO](docs/DEMO.md) — что работает, что симулируется, сценарий показа
- [PRODUCTION-ROADMAP](docs/PRODUCTION-ROADMAP.md) — план до production

## Происхождение и ограничения

- Технические данные 20 товаров взяты со страниц действующего сайта innoversagroup.kz (Satu.kz) 01.12.2026; источник и дата указаны на каждой карточке. Цены и остатки не публикуются.
- Изображения товаров — схематичные SVG (не фотографии). Иллюстрации на главной — схемы, не объекты компании.
- Демо-заявки и демо-трафик в панели сгенерированы программно и помечены «ТЕСТОВЫЕ ДАННЫЕ».
- Код написан с помощью ИИ-ассистента (Claude Code) по ТЗ пользователя; это не часть конкурсной работы LedgerGym в этом репозитории и не должно представляться как таковая.
