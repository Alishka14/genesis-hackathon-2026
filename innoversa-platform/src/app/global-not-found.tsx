import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Страница не найдена — INNOVERSA GROUP",
  description: "Запрошенная страница не существует.",
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="ru">
      <body className="rule-grid flex min-h-dvh items-center">
        <main className="container-x py-24">
          <p className="eyebrow eyebrow-accent">Ошибка 404</p>
          <h1 className="text-h1 mt-4 max-w-3xl font-semibold">Страница не найдена</h1>
          <p className="mt-4 max-w-xl text-lg text-graphite/75">Адрес мог измениться после переноса каталога. Перейдите в каталог или отправьте проектную заявку.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/ru/catalog/" className="btn btn-dark">
              Каталог продукции
            </a>
            <a href="/ru/request/" className="btn btn-primary">
              Получить коммерческое предложение
            </a>
            <a href="/ru/" className="btn btn-outline">
              На главную
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
