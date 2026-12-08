import Link from "next/link";
import { fmtYen, type MakerStats } from "@/lib/stats";
import { StatusBadge } from "./ui";

/** Tableau par constructeur : la base de la facturation. */
export default function StatsTable({ rows, showStatus = true }: { rows: MakerStats[]; showStatus?: boolean }) {
  const total = rows.reduce(
    (t, r) => ({ visitors: t.visitors + r.visitors, billable: t.billable + r.billable, leads: t.leads + r.leads, amount: t.amount + r.amount }),
    { visitors: 0, billable: 0, leads: 0, amount: 0 },
  );
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[900px] text-sm">
        <thead className="bg-movah-rose text-left text-xs">
          <tr>
            <th className="p-3">Constructeur</th>
            {showStatus && <th className="p-3">Statut</th>}
            <th className="p-3 text-right" title="Navigateurs distincts ayant interagi avec ce constructeur">Visiteurs uniques</th>
            <th className="p-3 text-right">Vues page</th>
            <th className="p-3 text-right">Vues modèles</th>
            <th className="p-3 text-right">Clics site</th>
            <th className="p-3 text-right">Clics tél.</th>
            <th className="p-3 text-right" title="Information, non facturé">Comparateur</th>
            <th className="p-3 text-right font-black">Clics facturables</th>
            <th className="p-3 text-right font-black">Demandes</th>
            <th className="p-3 text-right">Tarifs (clic / demande)</th>
            <th className="p-3 text-right font-black">Montant</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t">
              <td className="p-3 font-bold">
                <Link href={`/admin/makers/${r.id}`} className="hover:underline">
                  {r.name}
                </Link>
              </td>
              {showStatus && (
                <td className="p-3">
                  <StatusBadge status={r.status} />
                </td>
              )}
              <td className="p-3 text-right">{r.visitors}</td>
              <td className="p-3 text-right">{r.makerViews}</td>
              <td className="p-3 text-right">{r.productViews}</td>
              <td className="p-3 text-right">{r.websiteClicks}</td>
              <td className="p-3 text-right">{r.phoneClicks}</td>
              <td className="p-3 text-right text-movah-wine/60">{r.compareAdds}</td>
              <td className="p-3 text-right font-black">{r.billable}</td>
              <td className="p-3 text-right font-black">{r.leads}</td>
              <td className="p-3 text-right text-xs whitespace-nowrap text-movah-wine/70">
                {fmtYen(r.cpcYen)} / {fmtYen(r.leadPriceYen)}
              </td>
              <td className="p-3 text-right font-black whitespace-nowrap">{fmtYen(r.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t-2 border-movah-burgundy font-black">
          <tr>
            <td className="p-3" colSpan={showStatus ? 2 : 1}>
              Total
            </td>
            <td className="p-3 text-right" title="Somme par constructeur (un visiteur peut compter chez plusieurs constructeurs)">
              {total.visitors}
            </td>
            <td colSpan={5} />
            <td className="p-3 text-right">{total.billable}</td>
            <td className="p-3 text-right">{total.leads}</td>
            <td />
            <td className="p-3 text-right whitespace-nowrap">{fmtYen(total.amount)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
