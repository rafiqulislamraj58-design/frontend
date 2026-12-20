import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/Auth";
import { useToast } from "../../context/Toast";
import { errorMessage, statusOf } from "../../lib/api";
import { applyServerErrors } from "../../lib/forms";
import { BD_PHONE } from "../../lib/format";
import { Field, Spinner, useTitle } from "../../components/ui";

const safeRedirect = (r) => (r && r.startsWith("/") && !r.startsWith("//") ? r : null);

function useAfterAuth() {
  const [sp] = useSearchParams();
  const nav = useNavigate();
  return (user) => nav(user.role === "admin" ? "/admin" : safeRedirect(sp.get("redirect")) || "/", { replace: true });
}

export function Login() {
  const { t } = useTranslation();
  useTitle(t("a.login", "Log in"));
  const { user, login } = useAuth();
  const toast = useToast();
  const after = useAfterAuth();
  const [busy, setBusy] = useState(false);
  const schema = z.object({ email: z.string().trim().email(t("v.email", "Enter a valid email")), password: z.string().min(1, t("v.required", "Required")) });
  const { register, handleSubmit, setError, formState: { errors } } = useForm({ resolver: zodResolver(schema) });
  if (user) return <Navigate to={user.role === "admin" ? "/admin" : "/"} replace />;
  const onSubmit = async (v) => {
    setBusy(true);
    try { after(await login(v)); }
    catch (e) {
      if (statusOf(e) === 403) toast.error(t("a.inactive", "Your account is deactivated. Please contact the store."));
      else if (!applyServerErrors(e, setError)) toast.error(errorMessage(e, t));
    } finally { setBusy(false); }
  };
  return (
    <AuthCard title={t("a.login", "Log in")}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label={t("a.email", "Email")} error={errors.email?.message}><input className="input" type="email" autoComplete="email" {...register("email")} /></Field>
        <Field label={t("a.password", "Password")} error={errors.password?.message}><input className="input" type="password" autoComplete="current-password" {...register("password")} /></Field>
        <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner className="h-4 w-4" />}{t("a.login", "Log in")}</button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">{t("a.noacc", "New here?")} <Link className="font-semibold text-brand-700 hover:underline" to={`/register${location.search}`}>{t("a.register", "Create account")}</Link></p>
    </AuthCard>
  );
}

export function Register() {
  const { t } = useTranslation();
  useTitle(t("a.register", "Create account"));
  const { user, register: signup } = useAuth();
  const toast = useToast();
  const after = useAfterAuth();
  const [busy, setBusy] = useState(false);
  const schema = z.object({
    name: z.string().trim().min(2, t("v.min2", "At least 2 characters")),
    email: z.string().trim().email(t("v.email", "Enter a valid email")),
    password: z.string().min(8, t("v.pw8", "At least 8 characters")),
    phone: z.string().trim().refine((v) => !v || BD_PHONE.test(v), t("v.phone", "Enter a valid mobile number (01XXXXXXXXX)")),
  });
  const { register, handleSubmit, setError, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: { phone: "" } });
  if (user) return <Navigate to="/" replace />;
  const onSubmit = async (v) => {
    setBusy(true);
    try { after(await signup(v)); }
    catch (e) { if (!applyServerErrors(e, setError)) toast.error(errorMessage(e, t)); }
    finally { setBusy(false); }
  };
  return (
    <AuthCard title={t("a.register", "Create account")}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label={t("a.name", "Full name")} error={errors.name?.message}><input className="input" autoComplete="name" {...register("name")} /></Field>
        <Field label={t("a.email", "Email")} error={errors.email?.message}><input className="input" type="email" autoComplete="email" {...register("email")} /></Field>
        <Field label={t("a.password", "Password")} error={errors.password?.message} hint={t("v.pw8", "At least 8 characters")}><input className="input" type="password" autoComplete="new-password" {...register("password")} /></Field>
        <Field label={`${t("a.phone", "Mobile")} (${t("common.optional", "optional")})`} error={errors.phone?.message}><input className="input" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" {...register("phone")} /></Field>
        <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner className="h-4 w-4" />}{t("a.register", "Create account")}</button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">{t("a.have", "Already have an account?")} <Link className="font-semibold text-brand-700 hover:underline" to={`/login${location.search}`}>{t("a.login", "Log in")}</Link></p>
    </AuthCard>
  );
}

const AuthCard = ({ title, children }) => (
  <div className="mx-auto max-w-sm"><div className="card p-6"><h1 className="mb-5 text-xl font-bold">{title}</h1>{children}</div></div>
);
