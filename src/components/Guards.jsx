import { Navigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useAuth } from "../context/Auth";
import { Spinner } from "./ui";

export function Splash() {
  return <div className="flex min-h-[50vh] items-center justify-center text-brand-700"><Spinner className="h-8 w-8" /></div>;
}

// UX-only guard — the server is the real authority.
export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Splash />;
  if (!user) return <Navigate to={`/login?redirect=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  return children;
}

export function RequireAdmin({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Splash />;
  if (!user) return <Navigate to={`/login?redirect=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  if (user.role !== "admin") return <Forbidden />;
  return children;
}

export function Forbidden() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <div className="text-6xl font-bold text-slate-300">403</div>
      <h1 className="mt-3 text-xl font-bold">{t("forbidden.title", "You don't have access to this page")}</h1>
      <Link to="/" className="btn-primary mt-6">{t("common.home", "Home")}</Link>
    </div>
  );
}

export function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <div className="text-6xl font-bold text-slate-300">404</div>
      <h1 className="mt-3 text-xl font-bold">{t("nf.title", "Page not found")}</h1>
      <Link to="/" className="btn-primary mt-6">{t("common.home", "Home")}</Link>
    </div>
  );
}
