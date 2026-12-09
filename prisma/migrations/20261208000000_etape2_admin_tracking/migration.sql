-- Étape 2 : fiches avec statut (formulaire constructeur + validation admin),
-- suivi des clics (modèle économique) et demandes envoyées par e-mail.
-- Migration écrite à la main pour CONSERVER les données existantes (renommages au lieu de suppressions).

-- Enums
CREATE TYPE "ListingStatus" AS ENUM ('PENDING', 'PUBLISHED', 'HIDDEN', 'REJECTED');
CREATE TYPE "EventType" AS ENUM ('MAKER_VIEW', 'PRODUCT_VIEW', 'WEBSITE_CLICK', 'PHONE_CLICK', 'COMPARE_ADD', 'CONTACT_SENT');
CREATE TYPE "LeadStatus" AS ENUM ('NEW', 'SENT', 'FAILED', 'ARCHIVED');
CREATE TYPE "Source" AS ENUM ('SEED', 'FORM', 'ADMIN');

-- Manufacturer
ALTER TABLE "Manufacturer"
  ADD COLUMN "adminNotes" TEXT,
  ADD COLUMN "color" TEXT NOT NULL DEFAULT '#270000',
  ADD COLUMN "contactEmail" TEXT,
  ADD COLUMN "contactName" TEXT,
  ADD COLUMN "contactPhone" TEXT,
  ADD COLUMN "cpcYen" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "leadPriceYen" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "references" TEXT,
  ADD COLUMN "slug" TEXT,
  ADD COLUMN "source" "Source" NOT NULL DEFAULT 'ADMIN',
  ADD COLUMN "status" "ListingStatus" NOT NULL DEFAULT 'PENDING',
  ADD COLUMN "tagline" TEXT NOT NULL DEFAULT '';
UPDATE "Manufacturer" SET "slug" = "id" WHERE "slug" IS NULL;
ALTER TABLE "Manufacturer" ALTER COLUMN "slug" SET NOT NULL;
UPDATE "Manufacturer" SET "description" = '' WHERE "description" IS NULL;
ALTER TABLE "Manufacturer" ALTER COLUMN "description" SET NOT NULL, ALTER COLUMN "description" SET DEFAULT '';
-- texte « a、b、c » -> liste
ALTER TABLE "Manufacturer"
  ALTER COLUMN "specialties" TYPE TEXT[] USING COALESCE(string_to_array("specialties", '、'), ARRAY[]::TEXT[]),
  ALTER COLUMN "strengths" TYPE TEXT[] USING COALESCE(string_to_array("strengths", '、'), ARRAY[]::TEXT[]);

-- Product : renommages (mm -> cm)
ALTER TABLE "Product" RENAME COLUMN "chassisType" TO "chassis";
ALTER TABLE "Product" RENAME COLUMN "mediaUrls" TO "images";
ALTER TABLE "Product" RENAME COLUMN "surfaceM2" TO "areaM2";
ALTER TABLE "Product" RENAME COLUMN "lengthMm" TO "lengthCm";
ALTER TABLE "Product" RENAME COLUMN "widthMm" TO "widthCm";
ALTER TABLE "Product" RENAME COLUMN "heightMm" TO "heightCm";
UPDATE "Product" SET "lengthCm" = ROUND("lengthCm" / 10.0), "widthCm" = ROUND("widthCm" / 10.0), "heightCm" = ROUND("heightCm" / 10.0);
ALTER TABLE "Product"
  ADD COLUMN "capacity" TEXT,
  ADD COLUMN "category" TEXT NOT NULL DEFAULT 'trailer',
  ADD COLUMN "features" TEXT[],
  ADD COLUMN "installation" TEXT,
  ADD COLUMN "isNew" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "layout" TEXT,
  ADD COLUMN "license" TEXT,
  ADD COLUMN "popular" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "priceNote" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "registration" TEXT,
  ADD COLUMN "slug" TEXT,
  ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "sourceUrl" TEXT,
  ADD COLUMN "status" "ListingStatus" NOT NULL DEFAULT 'PENDING',
  ADD COLUMN "usages" TEXT[],
  ADD COLUMN "utilities" TEXT;
UPDATE "Product" SET "slug" = "id" WHERE "slug" IS NULL;
ALTER TABLE "Product" ALTER COLUMN "slug" SET NOT NULL;
UPDATE "Product" p SET "category" = c."slug" FROM "Category" c WHERE p."categoryId" = c."id";

ALTER TABLE "Product" DROP CONSTRAINT "Product_manufacturerId_fkey";
ALTER TABLE "Product" ADD CONSTRAINT "Product_manufacturerId_fkey" FOREIGN KEY ("manufacturerId") REFERENCES "Manufacturer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- QuoteRequest
ALTER TABLE "QuoteRequest"
  ADD COLUMN "company" TEXT,
  ADD COLUMN "emailError" TEXT,
  ADD COLUMN "groupId" TEXT,
  ADD COLUMN "locale" TEXT,
  ADD COLUMN "sentAt" TIMESTAMP(3),
  ADD COLUMN "status" "LeadStatus" NOT NULL DEFAULT 'NEW',
  ADD COLUMN "type" TEXT NOT NULL DEFAULT 'quote',
  ADD COLUMN "visitorId" TEXT;

-- Event
CREATE TABLE "Event" (
    "id" TEXT NOT NULL,
    "type" "EventType" NOT NULL,
    "manufacturerId" TEXT,
    "productId" TEXT,
    "visitorId" TEXT NOT NULL,
    "path" TEXT,
    "locale" TEXT,
    "referrer" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Event_manufacturerId_createdAt_idx" ON "Event"("manufacturerId", "createdAt");
CREATE INDEX "Event_createdAt_idx" ON "Event"("createdAt");
CREATE INDEX "Event_visitorId_type_createdAt_idx" ON "Event"("visitorId", "type", "createdAt");
CREATE UNIQUE INDEX "Manufacturer_slug_key" ON "Manufacturer"("slug");
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
CREATE INDEX "Product_manufacturerId_idx" ON "Product"("manufacturerId");
CREATE INDEX "QuoteRequest_manufacturerId_createdAt_idx" ON "QuoteRequest"("manufacturerId", "createdAt");

ALTER TABLE "Event" ADD CONSTRAINT "Event_manufacturerId_fkey" FOREIGN KEY ("manufacturerId") REFERENCES "Manufacturer"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Event" ADD CONSTRAINT "Event_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
