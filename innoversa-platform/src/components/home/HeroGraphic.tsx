/**
 * Engineering-drawing style illustration of a steel frame with a coating
 * system callout. It is an illustration, not a photo of a company project.
 */
export function HeroGraphic() {
  const s = "#F5F5F2";
  return (
    <figure className="relative">
      <svg viewBox="0 0 560 520" className="h-auto w-full" role="img" aria-labelledby="hero-fig-title">
        <title id="hero-fig-title">Схема стального каркаса с системой защитного покрытия: грунт, огнезащитный слой, финишный слой</title>
        <g stroke="#344150" strokeWidth="1">
          {Array.from({ length: 12 }, (_, i) => (
            <line key={`v${i}`} x1={i * 48 + 8} y1="0" x2={i * 48 + 8} y2="520" />
          ))}
          {Array.from({ length: 11 }, (_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 48 + 16} x2="560" y2={i * 48 + 16} />
          ))}
        </g>
        {/* portal frame */}
        <g fill="none" stroke={s} strokeWidth="2.5">
          <path d="M70 470 V170 L280 70 L490 170 V470" />
          <path d="M88 470 V182 L280 92 L472 182 V470" strokeWidth="1.5" opacity=".7" />
          {/* truss web */}
          <path d="M88 182 L130 162 L150 196 L184 146 L208 178 L232 116 L256 160 L280 92 L304 160 L328 116 L352 178 L376 146 L410 196 L430 162 L472 182" strokeWidth="1.2" opacity=".6" />
          <path d="M70 470 H490" strokeWidth="1.5" />
          <path d="M60 470 H100 M460 470 H500" strokeWidth="4" />
        </g>
        {/* highlighted column with coating layers */}
        <g>
          <rect x="62" y="230" width="34" height="200" fill="#F97316" opacity=".95" />
          <rect x="68" y="230" width="22" height="200" fill="#94A3B8" />
          <rect x="73" y="230" width="12" height="200" fill="#1B2530" />
        </g>
        {/* callout */}
        <g fontFamily="IBM Plex Mono, monospace" fontSize="13" fill={s}>
          <line x1="96" y1="262" x2="190" y2="262" stroke="#F97316" />
          <line x1="90" y1="312" x2="190" y2="312" stroke="#94A3B8" />
          <line x1="85" y1="362" x2="190" y2="362" stroke={s} />
          <circle cx="96" cy="262" r="3" fill="#F97316" />
          <circle cx="90" cy="312" r="3" fill="#94A3B8" />
          <circle cx="85" cy="362" r="3" fill={s} />
          <text x="198" y="266">03 ФИНИШНЫЙ СЛОЙ</text>
          <text x="198" y="316">02 ОГНЕЗАЩИТА · по проекту</text>
          <text x="198" y="366">01 АНТИКОРРОЗИОННЫЙ ГРУНТ</text>
        </g>
        {/* dimension */}
        <g stroke="#64748B" strokeWidth="1" fill="none">
          <path d="M70 495 H490 M70 488 V502 M490 488 V502" />
        </g>
        <text x="280" y="512" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="12" fill="#94A3B8">
          S, м² × q, кг/м² × n × k → комплектация объекта
        </text>
      </svg>
      <figcaption className="mono mt-2 text-[11px] tracking-wide text-steel-2 uppercase">Иллюстрация · не фотография объекта компании</figcaption>
    </figure>
  );
}
