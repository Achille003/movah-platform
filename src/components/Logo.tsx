import Image from "next/image";

/** Wordmark « M●VAH » : le « O » est un cercle Bright Red (charte). */
export function Wordmark({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex items-center font-black leading-none tracking-tight ${light ? "text-white" : "text-movah-burgundy"} ${className}`}
      aria-label="MOVAH"
    >
      M
      <span className="mx-[0.04em] inline-block size-[0.78em] rounded-full bg-movah-red" aria-hidden />
      VAH
    </span>
  );
}

/** Symbole + wordmark. `light` = version blanche pour fonds bordeaux. */
export default function Logo({ light = false, size = 40 }: { light?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Image
        src={light ? "/logo-white.png" : "/logo.png"}
        alt=""
        width={Math.round(size * 1.43)}
        height={size}
        priority
      />
      <Wordmark light={light} className="text-[1.45rem]" />
    </span>
  );
}
