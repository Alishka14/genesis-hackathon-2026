import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { dict, href, type Locale } from "@/lib/i18n";
import { breadcrumbLd } from "@/lib/seo/jsonld";

export function JsonLd({ data }: { data: object | object[] }) {
  // JSON.stringify output is escaped for "<" to prevent breaking out of the script tag.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export function Breadcrumbs({ locale, items }: { locale: Locale; items: Array<{ name: string; path: string }> }) {
  const all = [{ name: dict(locale).breadcrumbsHome, path: "/" }, ...items];
  return (
    <>
      <nav aria-label="Хлебные крошки" className="container-x pt-6">
        <ol className="flex flex-wrap items-center gap-1 text-sm text-steel">
          {all.map((it, i) => (
            <li key={it.path} className="flex items-center gap-1">
              {i > 0 && <ChevronRight size={14} aria-hidden="true" />}
              {i === all.length - 1 ? (
                <span aria-current="page" className="text-graphite">
                  {it.name}
                </span>
              ) : (
                <Link href={href(locale, it.path)} className="hover:text-graphite hover:underline">
                  {it.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbLd(locale, all)} />
    </>
  );
}

export function PageHead({ eyebrow, title, lead, children }: { eyebrow?: string; title: string; lead?: ReactNode; children?: ReactNode }) {
  return (
    <div className="container-x pt-8 pb-10 md:pt-12 md:pb-14">
      {eyebrow && <p className="eyebrow eyebrow-accent mb-4">{eyebrow}</p>}
      <h1 className="max-w-5xl text-h1 font-semibold">{title}</h1>
      {lead && <div className="mt-5 max-w-3xl text-lg leading-relaxed text-graphite/80">{lead}</div>}
      {children && <div className="mt-8">{children}</div>}
    </div>
  );
}

export function SectionTitle({ index, eyebrow, title, lead, action }: { index?: string; eyebrow: string; title: string; lead?: string; action?: ReactNode }) {
  return (
    <div className="mb-10 grid gap-6 border-t border-graphite pt-6 md:grid-cols-12">
      <p className="eyebrow md:col-span-3">
        {index && <span className="mr-3 text-accent-ink">{index}</span>}
        {eyebrow}
      </p>
      <div className="md:col-span-9">
        <h2 className="text-h2 max-w-3xl font-semibold">{title}</h2>
        {lead && <p className="mt-4 max-w-2xl text-base leading-relaxed text-graphite/75">{lead}</p>}
        {action && <div className="mt-6">{action}</div>}
      </div>
    </div>
  );
}

export function Notice({ tone = "info", title, children }: { tone?: "info" | "warn" | "demo"; title?: string; children: ReactNode }) {
  const styles = {
    info: "border-l-steel bg-white",
    warn: "border-l-accent bg-white",
    demo: "border-l-accent bg-graphite text-paper",
  }[tone];
  return (
    <div className={`border border-line border-l-4 p-4 text-sm leading-relaxed ${styles}`} role={tone === "warn" ? "note" : undefined}>
      {title && <p className="mb-1 font-semibold">{title}</p>}
      <div>{children}</div>
    </div>
  );
}

export function Badge({ children, tone = "line" }: { children: ReactNode; tone?: "line" | "accent" | "dark" | "ok" }) {
  const s = {
    line: "border border-line text-graphite bg-white",
    accent: "bg-accent text-graphite",
    dark: "bg-graphite text-paper",
    ok: "border border-ok/40 text-ok bg-white",
  }[tone];
  return <span className={`mono inline-flex items-center px-2 py-0.5 text-[11px] uppercase tracking-[0.06em] ${s}`}>{children}</span>;
}

export function SpecTable({ rows, caption }: { rows: Array<{ label: string; value: ReactNode }>; caption?: string }) {
  return (
    <table className="w-full border-collapse text-sm">
      {caption && <caption className="eyebrow mb-3 text-left">{caption}</caption>}
      <tbody>
        {rows.map((r) => (
          <tr key={r.label} className="border-t border-line align-top">
            <th scope="row" className="w-[42%] py-3 pr-4 text-left font-normal text-steel">
              {r.label}
            </th>
            <td className="py-3 font-medium">{r.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
