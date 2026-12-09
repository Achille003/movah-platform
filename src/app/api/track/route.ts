import { prisma } from "@/lib/prisma";
import { ADMIN_COOKIE, verifySession } from "@/lib/auth";
import type { EventType } from "@/generated/prisma/client";

// Enregistre une interaction visiteur. Règles anti-gonflage des clics facturables :
// - robots ignorés, visites de l'admin MOVAH ignorées ;
// - le même visiteur qui refait la même action sur le même constructeur / modèle
//   dans les 30 minutes n'est compté qu'une fois.
const TYPES: EventType[] = ["MAKER_VIEW", "PRODUCT_VIEW", "WEBSITE_CLICK", "PHONE_CLICK", "COMPARE_ADD"];
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse/i;
const DEDUPE_MS = 30 * 60 * 1000;
const str = (v: unknown, max: number) => (typeof v === "string" && v.length > 0 ? v.slice(0, max) : undefined);

export async function POST(req: Request) {
  const done = () => new Response(null, { status: 204 });
  if (BOT.test(req.headers.get("user-agent") ?? "")) return done();
  const cookie = req.headers.get("cookie")?.match(new RegExp(`${ADMIN_COOKIE}=([^;]+)`))?.[1];
  if (verifySession(cookie ? decodeURIComponent(cookie) : undefined)) return done();

  const body = await req.json().catch(() => null);
  const type = body?.type as EventType;
  const visitorId = str(body?.visitorId, 64);
  if (!TYPES.includes(type) || !visitorId || !/^[\w-]{8,64}$/.test(visitorId)) return done();

  const productSlug = str(body.product, 120);
  const makerSlug = str(body.maker, 120);
  const product = productSlug
    ? await prisma.product.findUnique({ where: { slug: productSlug }, select: { id: true, manufacturerId: true } })
    : null;
  const maker = makerSlug ? await prisma.manufacturer.findUnique({ where: { slug: makerSlug }, select: { id: true } }) : null;
  const manufacturerId = product?.manufacturerId ?? maker?.id;
  if (!manufacturerId) return done();

  const recent = await prisma.event.findFirst({
    where: {
      visitorId,
      type,
      manufacturerId,
      productId: product?.id ?? null,
      createdAt: { gte: new Date(Date.now() - DEDUPE_MS) },
    },
    select: { id: true },
  });
  if (recent) return done();

  await prisma.event.create({
    data: {
      type,
      visitorId,
      manufacturerId,
      productId: product?.id,
      path: str(body.path, 300),
      locale: str(body.locale, 10),
      referrer: str(body.referrer, 300),
    },
  });
  return done();
}
