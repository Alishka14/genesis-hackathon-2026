import Link from "next/link";
import type { ReactNode } from "react";

export function DashShell({ children, active, scope }: { children: ReactNode; active: "overview" | "leads"; scope?: string }) {
  const q = scope && scope !== "all" ? `?scope=${scope}` : "";
  const tab = (key: string, href: string, label: string) => (
    <Link href={href + q} aria-current={active === key ? "page" : undefined} className={`flex min-h-11 items-center px-4 text-sm font-medium ${active === key ? "bg-paper text-graphite" : "text-paper/80 hover:text-paper"}`}>
      {label}
    </Link>
  );
  return (
    <>
      <header className="bg-graphite text-paper">
        <div className="container-x flex flex-wrap items-center justify-between gap-4 pt-4">
          <div className="flex items-center gap-3">
            <span className="h-8 w-2 bg-accent" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold tracking-[0.04em]">INNOVERSA GROUP</p>
              <p className="mono text-[10px] tracking-[0.14em] text-steel-2 uppercase">Панель владельца · демо</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Link href="/ru/" className="text-paper/80 hover:text-paper">
              Публичный сайт
            </Link>
            <form action="/api/auth/logout/" method="post">
              <button className="btn btn-outline-light btn-sm">Выйти</button>
            </form>
          </div>
        </div>
        <nav className="container-x mt-4 flex gap-1" aria-label="Разделы панели">
          {tab("overview", "/dashboard/", "Обзор")}
          {tab("leads", "/dashboard/leads/", "Заявки")}
        </nav>
      </header>
      <div className="border-b border-accent bg-accent/15">
        <p className="container-x mono py-2 text-xs">
          ТЕСТОВЫЕ ДАННЫЕ: демо-заявки (ID «DEMO-…») и демо-трафик сгенерированы программно и не отражают реальную деятельность компании. Заявки, отправленные через демо-сайт, помечены как
          «Локальная».
        </p>
      </div>
      <main className="container-x py-8">{children}</main>
    </>
  );
}

export function ScopeSwitch({ scope, base }: { scope: string; base: string }) {
  const opts: Array<[string, string]> = [
    ["all", "Все данные"],
    ["real", "Только заявки с демо-сайта"],
    ["demo", "Только тестовый набор"],
  ];
  return (
    <div className="flex flex-wrap gap-1" role="group" aria-label="Набор данных">
      {opts.map(([v, l]) => (
        <Link key={v} href={v === "all" ? base : `${base}?scope=${v}`} aria-current={scope === v ? "true" : undefined} className={`flex min-h-10 items-center border px-3 text-sm ${scope === v ? "border-graphite bg-graphite text-paper" : "border-line bg-white hover:border-graphite"}`}>
          {l}
        </Link>
      ))}
    </div>
  );
}
