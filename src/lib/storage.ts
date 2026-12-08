import "server-only";
// Photos, logos et plans : stockés dans Supabase Storage (bucket public « media »).
import { randomBytes } from "node:crypto";
import { supabaseAdmin } from "@/lib/auth";

const BUCKET = "media";
export const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 Mo par fichier
const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

let bucketReady: Promise<void> | null = null;
function ensureBucket() {
  bucketReady ??= (async () => {
    const sb = supabaseAdmin();
    const { data } = await sb.storage.getBucket(BUCKET);
    if (!data) {
      const { error } = await sb.storage.createBucket(BUCKET, { public: true, fileSizeLimit: MAX_FILE_BYTES });
      if (error && !/exists/i.test(error.message)) throw error;
    }
  })().catch((e) => {
    bucketReady = null;
    throw e;
  });
  return bucketReady;
}

/** Fichiers réellement envoyés dans un champ de formulaire (ignore les champs vides). */
export const filesOf = (form: FormData, name: string) =>
  form.getAll(name).filter((f): f is File => f instanceof File && f.size > 0);

export function checkFile(file: File, allowPdf = false): string | null {
  const ext = TYPES[file.type];
  if (!ext || (ext === "pdf" && !allowPdf)) return `${file.name} : format non accepté (JPEG, PNG, WebP${allowPdf ? ", PDF" : ""}).`;
  if (file.size > MAX_FILE_BYTES) return `${file.name} : fichier trop lourd (5 Mo maximum).`;
  return null;
}

/** Envoie le fichier et renvoie son URL publique. */
export async function uploadFile(file: File, folder: string): Promise<string> {
  await ensureBucket();
  const path = `${folder}/${Date.now()}-${randomBytes(4).toString("hex")}.${TYPES[file.type]}`;
  const sb = supabaseAdmin();
  const { error } = await sb.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`Envoi du fichier impossible : ${error.message}`);
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
