import Link from "next/link";

export function Logo({ href, dark = false }: { href: string; dark?: boolean }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-3" aria-label="INNOVERSA GROUP — на главную">
      <svg width="36" height="36" viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
        <rect width="64" height="64" fill={dark ? "#F5F5F2" : "#101820"} />
        <rect x="14" y="14" width="8" height="36" fill="#F97316" />
        <path d="M30 50V14h6l14 24V14h6v36h-6L36 26v24z" fill={dark ? "#101820" : "#F5F5F2"} />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`text-[15px] font-bold tracking-[0.04em] ${dark ? "text-paper" : "text-graphite"}`}>INNOVERSA GROUP</span>
        <span className={`mono mt-1 text-[10px] tracking-[0.14em] uppercase ${dark ? "text-steel-2" : "text-steel"}`}>Project Supply Platform</span>
      </span>
    </Link>
  );
}
