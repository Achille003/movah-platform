import type { DayStats } from "@/lib/stats";
import { getT } from "./i18n";

// Histogramme des clics facturables par jour (une seule série : pas de légende, le titre la nomme).
// Couleur validée (validate_palette : contraste ≥ 3:1 sur blanc, hors couleurs d'alerte).
const BAR = "#a33a3a";

export default async function DailyChart({ data, title }: { data: DayStats[]; title: string }) {
  const { t: all } = await getT();
  const t = all.chart;
  const label = (day: string) => {
    const [, m, d] = day.split("-");
    return t.dayLabel(Number(m), Number(d));
  };
  const max = Math.max(1, ...data.map((d) => d.clicks));
  const peak = data.reduce((a, b) => (b.clicks > a.clicks ? b : a), data[0]);
  const ticks = [0, Math.floor((data.length - 1) / 2), data.length - 1];
  return (
    <figure className="card p-5">
      <figcaption className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-black">{title}</span>
        <span className="text-xs text-movah-wine/60">{t.hover}</span>
      </figcaption>
      <div className="relative h-48 border-b border-movah-gray">
        {/* ligne de repère discrète au maximum (la valeur est écrite sur la barre la plus haute) */}
        <div className="absolute inset-x-0 top-0 border-t border-dashed border-movah-gray/70" aria-hidden />
        <div className="absolute inset-0 flex items-end gap-[2px]">
          {data.map((d) => (
            <div key={d.day} className="group relative flex h-full flex-1 items-end justify-center" tabIndex={0} aria-label={`${label(d.day)} — ${t.clicks} ${d.clicks}, ${t.visitors} ${d.visitors}, ${t.leads} ${d.leads}`}>
              {d.clicks > 0 && (
                <div className="w-full max-w-6 rounded-t-[4px] transition-opacity group-hover:opacity-80" style={{ height: `${(d.clicks / max) * 100}%`, background: BAR }} />
              )}
              {d === peak && d.clicks > 0 && (
                <span className="absolute text-[10px] font-bold text-movah-burgundy" style={{ bottom: `calc(${(d.clicks / max) * 100}% + 2px)` }}>
                  {d.clicks}
                </span>
              )}
              <div className="pointer-events-none absolute bottom-full z-10 mb-1 hidden w-max rounded-lg bg-movah-burgundy px-3 py-2 text-xs text-white shadow-lg group-hover:block group-focus:block">
                <p className="font-bold">{label(d.day)}</p>
                <p>
                  {t.clicks} : {d.clicks}
                </p>
                <p>
                  {t.visitors} : {d.visitors}
                </p>
                <p>
                  {t.leads} : {d.leads}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="relative mt-1 h-4 text-[10px] text-movah-wine/60">
        {ticks.map((i) => (
          <span key={i} className="absolute -translate-x-1/2" style={{ left: `${((i + 0.5) / data.length) * 100}%` }}>
            {label(data[i].day)}
          </span>
        ))}
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-xs font-bold text-movah-wine/70">{t.asTable}</summary>
        <table className="mt-2 w-full text-xs">
          <thead>
            <tr className="text-left text-movah-wine/60">
              <th className="py-1">{t.day}</th>
              <th className="text-right">{t.clicks}</th>
              <th className="text-right">{t.visitors}</th>
              <th className="text-right">{t.leads}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.day} className="border-t">
                <td className="py-1">{d.day}</td>
                <td className="text-right">{d.clicks}</td>
                <td className="text-right">{d.visitors}</td>
                <td className="text-right">{d.leads}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
