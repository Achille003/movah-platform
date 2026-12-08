// Petits éléments d'interface partagés par les pages de l'admin (composants serveur).
import { CheckCircle2, TriangleAlert } from "lucide-react";

export const STATUS_LABEL: Record<string, string> = {
  PENDING: "En attente",
  PUBLISHED: "Publié",
  HIDDEN: "Masqué",
  REJECTED: "Refusé",
};
const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-900",
  PUBLISHED: "bg-green-100 text-green-900",
  HIDDEN: "bg-gray-200 text-gray-700",
  REJECTED: "bg-red-100 text-red-800",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${STATUS_STYLE[status] ?? ""}`}>{STATUS_LABEL[status] ?? status}</span>;
}

/** Message affiché après une action (paramètres ?ok=… ou ?error=… de l'URL). */
export function Flash({ sp }: { sp: { ok?: string; error?: string } }) {
  if (sp.error)
    return (
      <p role="alert" className="mb-6 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm font-bold text-red-800">
        <TriangleAlert className="size-4 shrink-0" /> {sp.error}
      </p>
    );
  if (sp.ok)
    return (
      <p role="status" className="mb-6 flex items-center gap-2 rounded-xl bg-green-50 p-3 text-sm font-bold text-green-800">
        <CheckCircle2 className="size-4 shrink-0" /> {sp.ok}
      </p>
    );
  return null;
}

type FieldProps = { label: string; name: string; value?: string | number | null; type?: string; area?: boolean; hint?: string; required?: boolean; rows?: number };

export function F({ label, name, value, type = "text", area, hint, required, rows = 3 }: FieldProps) {
  return (
    <div>
      <label className="label" htmlFor={name}>
        {label}
        {required && " *"}
      </label>
      {area ? (
        <textarea id={name} name={name} rows={rows} defaultValue={value ?? ""} className="input" required={required} />
      ) : (
        <input id={name} name={name} type={type} defaultValue={value ?? ""} className={`input ${type === "color" ? "h-11 cursor-pointer p-1" : ""}`} required={required} step={type === "number" ? "any" : undefined} />
      )}
      {hint && <p className="mt-1 text-xs text-movah-wine/60">{hint}</p>}
    </div>
  );
}

export function Check({ label, name, checked }: { label: string; name: string; checked?: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm font-bold">
      <input type="checkbox" name={name} defaultChecked={checked} className="size-4 accent-movah-burgundy" />
      {label}
    </label>
  );
}

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-black sm:text-3xl">{title}</h1>
      {children}
    </div>
  );
}
