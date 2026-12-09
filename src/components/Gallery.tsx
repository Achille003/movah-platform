"use client";
import { useState } from "react";

/** Photos envoyées par le constructeur (stockées dans Supabase Storage). */
export default function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      {/* eslint-disable-next-line @next/next/no-img-element -- photos externes (Supabase), pas d'optimisation nécessaire */}
      <img src={images[i]} alt={alt} className="aspect-[4/3] w-full rounded-3xl bg-movah-rose object-cover" />
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((src, k) => (
            <button
              key={src}
              onClick={() => setI(k)}
              className={`overflow-hidden rounded-xl border-2 ${k === i ? "border-movah-burgundy" : "border-transparent"}`}
              aria-label={`${alt} ${k + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="aspect-square w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
