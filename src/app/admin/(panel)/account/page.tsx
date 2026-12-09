import type { Metadata } from "next";
import { requireAdmin, adminEmails } from "@/lib/auth";
import { changePasswordAction } from "../../actions";
import { Flash, PageTitle } from "../../ui";
import { getT } from "../../i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t.nav.account };
}

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const admin = await requireAdmin();
  const { t: all } = await getT();
  const t = all.account;
  return (
    <>
      <PageTitle title={all.nav.account} />
      <Flash sp={await searchParams} />
      <div className="grid gap-6 lg:grid-cols-2">
        <form action={changePasswordAction} className="card space-y-4 p-6">
          <h2 className="text-lg font-black">{t.changePw}</h2>
          <p className="text-sm text-movah-wine/70">{t.loggedAs(admin.email)}</p>
          {[
            ["current", t.current, "current-password"],
            ["next", t.next, "new-password"],
            ["confirm", t.confirm, "new-password"],
          ].map(([name, label, ac]) => (
            <div key={name}>
              <label className="label" htmlFor={name}>{label}</label>
              <input id={name} name={name} type="password" autoComplete={ac} required minLength={name === "current" ? 1 : 12} className="input" />
            </div>
          ))}
          <button className="btn-primary">{all.common.save}</button>
        </form>
        <div className="card space-y-3 p-6 text-sm">
          <h2 className="text-lg font-black">{t.accessTitle}</h2>
          <p>{t.allowed}</p>
          <ul className="list-disc pl-5">
            {adminEmails().map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
          <p className="text-movah-wine/70">
            {t.addHow} <code>npm run admin:password -- name@example.jp</code>
          </p>
        </div>
      </div>
    </>
  );
}
