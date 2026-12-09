"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Eye, EyeOff, Globe, Loader2, Moon, Sun } from "lucide-react";
import { loginAction, type LoginState } from "@/lib/auth-actions";
import { usePreferences } from "@/components/preferences-provider";

const inputClass =
  "block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 " +
  "focus:border-skyterra-blue focus:outline-none focus:ring-2 focus:ring-skyterra-blue/20 " +
  "aria-[invalid=true]:border-red-500";

export default function LoginForm({ from }: { from: string }) {
  const [state, formAction] = useFormState<LoginState, FormData>(loginAction, {});
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { lang, theme, toggleLang, toggleTheme, t } = usePreferences();
  const hasError = Boolean(state.error);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {t.login.title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {t.login.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 self-start">
          <button
            type="button"
            onClick={toggleLang}
            title={t.header.toggleLang}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-skyterra-cyan" />
            <span>{lang.toUpperCase()}</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            title={t.header.toggleTheme}
            className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-gray-500" />
            )}
          </button>
        </div>
      </div>

      <form action={formAction} className="space-y-5" noValidate>
        <input type="hidden" name="from" value={from} />

        {hasError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
          >
            {state.error}
          </p>
        )}

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
            {t.login.emailLabel}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            placeholder="nama@skyterra.co.id"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={hasError}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
            {t.login.passwordLabel}
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={hasError}
              className={inputClass + " pr-11"}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? t.login.hidePass : t.login.showPass}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-slate-400 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyterra-blue/30"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <SubmitButton label={t.login.submit} pendingLabel={t.login.submitting} />
      </form>
    </div>
  );
}

function SubmitButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-skyterra-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-skyterra-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-skyterra-blue disabled:opacity-70"
    >
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      {pending ? pendingLabel : label}
    </button>
  );
}
