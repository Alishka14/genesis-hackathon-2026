import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/lib/catalog/schema";
import { catalog, MATERIAL_TYPE_LABELS, SURFACE_LABELS } from "@/lib/catalog/repository";
import { href, type Locale } from "@/lib/i18n";

export function ProductCard({ p, locale, priority = false }: { p: Product; locale: Locale; priority?: boolean }) {
  const m = catalog.manufacturer(p.manufacturer);
  return (
    <article className="group relative flex h-full flex-col border border-line bg-white transition-colors hover:border-graphite">
      <Image
        src={`/products/${p.slug}.svg`}
        alt={`Схематичное изображение упаковки: ${p.name}`}
        width={800}
        height={600}
        className="aspect-[4/3] w-full object-cover"
        priority={priority}
        unoptimized
      />
      <div className="flex flex-1 flex-col p-5">
        <p className="mono text-xs text-steel">
          {m?.name}
          {p.code ? ` · ${p.code}` : ""}
        </p>
        <h3 className="mt-2 text-[17px] leading-snug font-semibold">
          <Link href={href(locale, `/products/${p.slug}/`)} className="after:absolute after:inset-0">
            {p.name}
          </Link>
        </h3>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-graphite/75">{p.summary}</p>
        <dl className="mt-auto grid grid-cols-2 gap-x-4 gap-y-1 border-t border-line pt-4 text-xs">
          <dt className="text-steel">Тип</dt>
          <dd className="text-right font-medium">{MATERIAL_TYPE_LABELS[p.materialType]}</dd>
          <dt className="text-steel">Поверхность</dt>
          <dd className="text-right font-medium">{p.surfaces.map((s) => SURFACE_LABELS[s]).join(", ") || "—"}</dd>
          <dt className="text-steel">Расход</dt>
          <dd className="mono text-right font-medium">{p.consumption ? p.consumption.raw : "по проекту"}</dd>
        </dl>
      </div>
      <ArrowUpRight className="absolute top-4 right-4 text-paper opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" size={22} />
    </article>
  );
}
