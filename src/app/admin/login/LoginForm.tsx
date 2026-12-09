"use client";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { loginAction } from "../actions";

export default function LoginForm({ labels }: { labels: { email: string; password: string; submit: string } }) {
  const [error, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">{labels.email}</label>
        <input id="email" name="email" type="email" autoComplete="username" required defaultValue="admin@movah.jp" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">{labels.password}</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="input" />
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <button disabled={pending} className="btn-primary w-full disabled:opacity-60">
        {pending && <Loader2 className="size-4 animate-spin" />} {labels.submit}
      </button>
    </form>
  );
}
