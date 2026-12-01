import type { Metadata } from "next";

export const metadata: Metadata = { title: "Вход" };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="rule-grid flex min-h-dvh items-center justify-center p-4">
      <form action="/api/auth/login/" method="post" className="w-full max-w-md border border-graphite bg-white p-8">
        <p className="eyebrow eyebrow-accent">INNOVERSA GROUP · демо</p>
        <h1 className="mt-3 text-2xl font-semibold">Панель владельца</h1>
        <p className="mt-2 text-sm text-graphite/75">
          Демонстрационный доступ по коду (указан в docs/DEMO.md). В production — учётные записи, роли, серверный контроль доступа и журнал действий.
        </p>
        <label htmlFor="code" className="field-label mt-6">
          Код доступа
        </label>
        <input id="code" name="code" type="password" required className="field" autoComplete="current-password" aria-invalid={error ? true : undefined} aria-describedby={error ? "login-err" : undefined} />
        {error && (
          <p id="login-err" className="field-error" role="alert">
            Неверный код доступа
          </p>
        )}
        <button className="btn btn-dark mt-6 w-full">Войти</button>
      </form>
    </main>
  );
}
