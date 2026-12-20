import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, unwrap } from "../lib/api";
import { useAuth } from "../context/Auth";
import LangSwitch from "./LangSwitch";

export default function AdminLayout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const dash = useQuery({ queryKey: ["admin-dashboard"], queryFn: async () => unwrap(await api.get("/admin/dashboard")), refetchInterval: 60000 });
  const pending = dash.data?.pendingOrders || 0;
  const items = [
    ["/admin", t("ad.dash", "Dashboard"), "📊", true],
    ["/admin/orders", t("ad.orders", "Orders"), "🧾"],
    ["/admin/products", t("ad.products", "Products"), "📦"],
    ["/admin/categories", t("ad.cats", "Categories"), "🗂️"],
    ["/admin/customers", t("ad.customers", "Customers"), "👥"],
    ["/admin/settings", t("ad.settings", "Settings"), "⚙️"],
  ];
  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      <aside className={`fixed inset-y-0 left-0 z-40 w-60 transform bg-slate-900 text-slate-200 transition md:static md:translate-x-0 no-print ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-14 items-center px-4 text-lg font-bold text-white">MR Admin</div>
        <nav className="space-y-1 px-2" onClick={() => setOpen(false)}>
          {items.map(([to, label, icon, end]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-brand-700 text-white" : "hover:bg-slate-800"}`}>
              <span>{icon} {label}</span>
              {to === "/admin/orders" && pending > 0 && <span className="rounded-full bg-yellow-400 px-2 text-xs font-bold text-slate-900">{pending}</span>}
            </NavLink>
          ))}
        </nav>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-white px-3 no-print">
          <button className="rounded-lg p-2 hover:bg-slate-100 md:hidden" aria-label="Menu" onClick={() => setOpen(true)}>☰</button>
          <div className="flex-1" />
          <Link to="/" className="text-sm font-semibold text-brand-700 hover:underline">{t("ad.viewshop", "View shop")} ↗</Link>
          <LangSwitch />
          <span className="hidden text-sm sm:inline">{user?.name}</span>
          <button className="btn-outline btn-sm" onClick={async () => { await logout(); nav("/login"); }}>{t("h.logout", "Log out")}</button>
        </header>
        <main className="p-3 sm:p-5"><Outlet /></main>
      </div>
    </div>
  );
}
