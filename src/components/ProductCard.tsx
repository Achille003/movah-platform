"use client";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { useCompare } from "./CompareProvider";
import HouseVisual from "./HouseVisual";
import { categoryLabel, formatYen, getManufacturer, show, type Product } from "@/data/catalog";

export default function ProductCard({ product }: { product: Product }) {
  const { has, toggle } = useCompare();
  const maker = getManufacturer(product.manufacturerId);
  const selected = has(product.id);

  return (
    <article
      className={`card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg ${
        product.sponsored ? "ring-2 ring-movah-red" : ""
      }`}
    >
      <Link href={`/products/${product.id}`} className="relative block">
        <HouseVisual category={product.category} color={maker?.color} className="aspect-[16/10]" />
        <div className="absolute top-3 left-3 flex gap-1.5">
          {product.sponsored && (
            <span className="rounded-full bg-movah-burgundy px-2 py-0.5 text-[11px] font-bold text-white">PR</span>
          )}
          {product.isNew && (
            <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-movah-burgundy shadow">NEW</span>
          )}
        </div>
        <span className="absolute right-3 bottom-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold">
          {categoryLabel(product.category)}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link href={`/manufacturers/${product.manufacturerId}`} className="text-xs font-bold text-movah-wine/60 hover:underline">
          {maker?.name}
        </Link>
        <Link href={`/products/${product.id}`}>
          <h3 className="mt-1 text-lg leading-snug font-black group-hover:underline">{product.name}</h3>
        </Link>
        <p className="mt-2 text-2xl font-black">
          {formatYen(product.priceJpy)}
          <span className="ml-1 text-xs font-normal text-movah-wine/60">〜 {product.priceNote}</span>
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg bg-movah-rose/60 p-2">
            <dt className="text-movah-wine/60">面積</dt>
            <dd className="font-bold">{show(product.areaM2, " m²")}</dd>
          </div>
          <div className="rounded-lg bg-movah-rose/60 p-2">
            <dt className="text-movah-wine/60">定員</dt>
            <dd className="font-bold">{show(product.capacity)}</dd>
          </div>
        </dl>
        <div className="mt-auto flex gap-2 pt-4">
          <Link href={`/products/${product.id}`} className="btn-outline flex-1 !px-3 !py-2">
            詳細
          </Link>
          <button
            onClick={() => toggle(product.id)}
            className={`flex-1 !px-3 !py-2 ${selected ? "btn-primary" : "btn-accent"}`}
            aria-pressed={selected}
          >
            {selected ? <Check className="size-4" /> : <Plus className="size-4" />}
            {selected ? "比較中" : "比較に追加"}
          </button>
        </div>
      </div>
    </article>
  );
}
