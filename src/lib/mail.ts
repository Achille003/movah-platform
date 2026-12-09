import "server-only";
// Envoi des e-mails (Resend). Sans RESEND_API_KEY, rien n'est envoyé :
// les demandes restent enregistrées et visibles dans l'admin (statut « non envoyé »).
import { Resend } from "resend";
import { adminEmails } from "@/lib/auth";

export const mailEnabled = () => !!process.env.RESEND_API_KEY;
const from = () => process.env.MAIL_FROM || "MOVAH <noreply@movah.jp>";

export type MailResult = { ok: true } | { ok: false; error: string };

export async function sendMail(opts: { to: string[]; subject: string; text: string; replyTo?: string; bccAdmin?: boolean }): Promise<MailResult> {
  if (!mailEnabled()) return { ok: false, error: "RESEND_API_KEY absent : e-mail non envoyé" };
  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: from(),
      to: opts.to,
      bcc: opts.bccAdmin ? adminEmails() : undefined,
      replyTo: opts.replyTo,
      subject: opts.subject,
      text: opts.text,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Prévient l'équipe MOVAH (nouvelle inscription constructeur, demande sans constructeur…). */
export function notifyAdmin(subject: string, text: string) {
  const to = adminEmails();
  return to.length ? sendMail({ to, subject: `[MOVAH] ${subject}`, text }) : Promise.resolve({ ok: false as const, error: "ADMIN_EMAILS vide" });
}
