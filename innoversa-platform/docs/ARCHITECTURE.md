# Архитектура

## Обзор демо

```
Браузер ──► Next.js 16 (App Router)
             ├─ /[locale]/…        SSG-страницы (каталог, товары, решения, база знаний)
             │                      SSR: /catalog/ (поиск и фильтры через query)
             ├─ /dashboard/…       отдельный root layout, SSR, серверная проверка сессии
             ├─ /api/leads         приём заявок (Zod, honeypot, rate limit, same-origin)
             ├─ /api/events        первичная аналитика без ПДн
             ├─ /api/dashboard/*   статус/комментарии, экспорт CSV/XLSX (только с сессией)
             ├─ /api/auth/*        демо-вход по коду (HMAC-подписанная cookie)
             └─ sitemap.xml, robots.txt, llms.txt
Контент:  src/content/catalog/*.json, src/content/knowledge/*.json  (валидация Zod при сборке)
Данные:   .data/leads.json, .data/events.json  (демо-репозиторий, git-ignored)
Демо-набор: src/lib/demo/seed.ts (детерминированный генератор, isDemo: true)
```

## Слои
| Слой | Модули | Назначение |
|---|---|---|
| Контент | `src/content/**` | Товары, категории, производители, решения, отрасли, статьи, FAQ. Масштабирование каталога без изменения кода |
| Репозиторий каталога | `lib/catalog/schema.ts`, `repository.ts` | Zod-схемы, ссылочная целостность (ошибка сборки при битых ссылках), поиск и фильтры, пагинация |
| Доменная логика | `lib/calculator.ts`, `lib/attribution.ts`, `lib/leads/*`, `lib/analytics/*`, `lib/spec-parser.ts`, `lib/export.ts` | Чистые функции, покрыты unit-тестами |
| Серверный репозиторий | `lib/server/store.ts` | Заявки и события (JSON-файлы, сериализация записи) |
| Безопасность | `lib/server/security.ts`, `lib/server/auth.ts`, `next.config.ts` | Rate limit, same-origin, HMAC-сессия, заголовки, CSP |
| SEO | `lib/seo/metadata.ts`, `lib/seo/jsonld.ts`, `app/sitemap.ts`, `app/robots.ts` | Единая сборка `<head>` и разметки |
| Клиент | `lib/client/tracking.ts`, `lib/client/request-basket.ts` | Атрибуция в first-party storage, «проектная заявка» на устройстве |
| UI | `components/**` | Дизайн-система и интерактивные модули |

## Модель данных товара (ключевые поля)
`slug, name, code, manufacturer, category, materialType, summary, purpose[], surfaces[], usage, applicationAreas[], objectTypes[], tasks[], specs[], consumption{min,max,unit,basis,referenceThicknessMm,raw,note}, density, numberOfLayers, packages[{size,unit,label}], components, storage, calculationMethod, technicalSource{url,title,publisher,retrievedAt}, sourceDate, sourceNotes[], documents[], related[], keywords[], dataStatus`.

Соответствие полям ТЗ §10: `consumptionRate` = `consumption.min/max`, `consumptionUnit` = `consumption.unit`, `consumptionBasis` = `consumption.basis`, `density`, `packageSize` = `packages[].size`, `numberOfLayers`, `technicalSource`, `sourceDate`, `calculationMethod`.

## Ключевые решения
1. **SSG для публичных страниц** — контент товара в HTML без JS; быстрый LCP.
2. **Фасетный каталог через GET-форму** — работает без JS; комбинации фильтров `noindex` + canonical на `/catalog/`.
3. **Корзина заменена «проектной заявкой»** (localStorage) — материалы и расчёты копятся до отправки одной заявкой.
4. **Атрибуция фиксируется при загрузке модуля** — даже при быстром уходе со страницы с UTM.
5. **Никаких внешних скриптов** в демо — CSP `self`, шрифты локальные; Zod в режиме jitless (без `eval`).
6. **XLSX без зависимостей** — минимальный OOXML-писатель, защита от формульных инъекций.
7. **Отдельный root layout панели** — публичная навигация и JSON-LD не смешиваются с приватной зоной.

## Production-архитектура (после согласования)
| Компонент | Решение |
|---|---|
| БД | PostgreSQL + Prisma (`Product`, `Category`, `Manufacturer`, `Document`, `Lead`, `LeadFile`, `LeadNote`, `LeadStatusHistory`, `Event`, `User`, `AuditLog`) — `store.ts` и `repository.ts` заменяются реализациями с той же сигнатурой |
| Контент-менеджмент | Админка каталога или headless CMS; публикация с ревизиями; поле `dataStatus` для статуса проверки |
| API | Route Handlers / Server Actions, серверная валидация Zod (уже есть), idempotency-ключи |
| Авторизация | Auth.js / SSO, роли owner/manager, сессии в БД, 2FA, журнал действий |
| Файлы | Приватное S3-совместимое хранилище, pre-signed URL, антивирус (ClamAV), проверка MIME/сигнатур, лимиты, срок хранения |
| Уведомления | Telegram Bot API, e-mail (SMTP/транзакционный сервис), WhatsApp Business Platform — только официальные API |
| Аналитика | Первичные события (как в демо) + GA4/GTM и Яндекс Метрика с согласия; без ПДн |
| Поиск | Postgres full-text (русская морфология) → при росте Meilisearch/OpenSearch |
| Антиспам | Honeypot (есть), rate limit в Redis, Cloudflare Turnstile/hCaptcha при атаках |
| Логи и бэкапы | Структурные логи, ежедневные бэкапы БД с проверкой восстановления |
| Хостинг | Vercel / VPS с Node 22, HTTPS, CDN; IndexNow при публикации |

## Расширение каталога
Добавить объект в `src/content/catalog/products.json` → `npm run build`. Сборка упадёт с понятной ошибкой, если категория, производитель, связанный товар или тип объекта не существуют. Страница товара, sitemap, llms.txt, JSON-LD и визуал генерируются автоматически.
