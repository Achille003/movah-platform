import type { CategoryId } from "@/data/catalog";

// Illustration vectorielle en attendant les vraies photos fournies par les fabricants.
export default function HouseVisual({
  category,
  color = "#4a0e0e",
  className = "",
}: {
  category: CategoryId;
  color?: string;
  className?: string;
}) {
  const wheels = category === "trailer" || category === "tiny";
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-movah-rose to-white ${className}`}
      aria-hidden
    >
      <svg viewBox="0 0 320 200" className="absolute inset-0 h-full w-full">
        <circle cx="260" cy="45" r="22" fill="#fea5a4" opacity="0.7" />
        <path d="M0 170 Q80 150 160 165 T320 160 V200 H0Z" fill={color} opacity="0.08" />
        {category === "tiny" || category === "cabin" ? (
          <>
            <path d="M85 110 L160 55 L235 110Z" fill={color} />
            <rect x="95" y="108" width="130" height="50" rx="4" fill="#fff" stroke={color} strokeWidth="3" />
            <rect x="110" y="120" width="28" height="22" rx="3" fill="#fea5a4" />
            <rect x="180" y="118" width="26" height="40" rx="3" fill={color} opacity="0.85" />
          </>
        ) : category === "unit" ? (
          <>
            <rect x="70" y="80" width="180" height="78" rx="4" fill="#fff" stroke={color} strokeWidth="3" />
            <rect x="70" y="74" width="180" height="10" rx="2" fill={color} />
            <rect x="90" y="98" width="50" height="30" rx="3" fill="#fea5a4" />
            <rect x="160" y="98" width="30" height="60" rx="3" fill={color} opacity="0.85" />
            <rect x="205" y="98" width="30" height="30" rx="3" fill="#fea5a4" />
          </>
        ) : (
          <>
            <path d="M55 95 L160 62 L265 95Z" fill={color} />
            <rect x="60" y="93" width="200" height="62" rx="5" fill="#fff" stroke={color} strokeWidth="3" />
            <rect x="80" y="108" width="40" height="26" rx="3" fill="#fea5a4" />
            <rect x="140" y="108" width="28" height="47" rx="3" fill={color} opacity="0.85" />
            <rect x="190" y="108" width="50" height="26" rx="3" fill="#fea5a4" />
            <line x1="260" y1="148" x2="290" y2="155" stroke={color} strokeWidth="4" strokeLinecap="round" />
          </>
        )}
        {wheels && (
          <>
            <circle cx="125" cy="163" r="11" fill={color} />
            <circle cx="125" cy="163" r="4" fill="#fff" />
            <circle cx="195" cy="163" r="11" fill={color} />
            <circle cx="195" cy="163" r="4" fill="#fff" />
          </>
        )}
      </svg>
    </div>
  );
}
