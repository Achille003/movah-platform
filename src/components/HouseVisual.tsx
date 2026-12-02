import type { CategoryId } from "@/data/catalog";

const RED = "#ff3333";

/** Fenêtre à 4 carreaux, reprise du symbole MOVAH. */
function Win({ x, y, s, c }: { x: number; y: number; s: number; c: string }) {
  const g = s * 0.12;
  const h = (s - g) / 2;
  return (
    <g fill={c}>
      <rect x={x} y={y} width={h} height={h} rx={1.5} />
      <rect x={x + h + g} y={y} width={h} height={h} rx={1.5} />
      <rect x={x} y={y + h + g} width={h} height={h} rx={1.5} />
      <rect x={x + h + g} y={y + h + g} width={h} height={h} rx={1.5} />
    </g>
  );
}

// Illustration en attendant les vraies photos fournies par les fabricants.
export default function HouseVisual({
  category,
  color = "#270000",
  className = "",
}: {
  category: CategoryId;
  color?: string;
  className?: string;
}) {
  const wheels = category === "trailer" || category === "tiny";
  return (
    <div className={`relative overflow-hidden bg-movah-cream ${className}`} aria-hidden>
      <svg viewBox="0 0 320 200" className="absolute inset-0 h-full w-full">
        {/* diagonales de la charte */}
        <path d="M-20 200 L120 60 L200 60" stroke={RED} strokeOpacity="0.12" strokeWidth="10" fill="none" strokeLinecap="round" />
        <circle cx="268" cy="42" r="16" fill={RED} />
        {/* ligne de mouvement (≈10°) */}
        <path d="M40 182 L285 166 L270 176 Z" fill={color} opacity="0.9" />

        {category === "tiny" || category === "cabin" ? (
          <>
            <path d="M90 110 L160 58 L230 110" fill="none" stroke={RED} strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" />
            <rect x="100" y="104" width="120" height="56" rx="6" fill={color} />
            <Win x={115} y={117} s={26} c="#fff" />
            <rect x="178" y="118" width="26" height="42" rx="3" fill="#fff" opacity="0.9" />
          </>
        ) : category === "unit" ? (
          <>
            <rect x="70" y="72" width="180" height="10" rx="3" fill={RED} />
            <rect x="74" y="80" width="172" height="80" rx="6" fill={color} />
            <Win x={92} y={98} s={32} c="#fff" />
            <rect x="146" y="98" width="30" height="62" rx="3" fill="#fff" opacity="0.9" />
            <Win x={196} y={98} s={32} c="#fff" />
          </>
        ) : (
          <>
            <path d="M58 96 L160 60 L262 96" fill="none" stroke={RED} strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" />
            <rect x="64" y="92" width="192" height="64" rx="8" fill={color} />
            <Win x={82} y={106} s={30} c="#fff" />
            <rect x="140" y="106" width="28" height="50" rx="3" fill="#fff" opacity="0.9" />
            <Win x={196} y={106} s={30} c="#fff" />
            <line x1="256" y1="148" x2="286" y2="154" stroke={color} strokeWidth="5" strokeLinecap="round" />
          </>
        )}
        {wheels && (
          <>
            <circle cx="125" cy="162" r="11" fill={color} stroke="#fff" strokeWidth="3" />
            <circle cx="195" cy="162" r="11" fill={color} stroke="#fff" strokeWidth="3" />
          </>
        )}
      </svg>
    </div>
  );
}
