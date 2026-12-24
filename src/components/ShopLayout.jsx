import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/Auth";
import { useCart, useCategories, useSettings } from "../lib/hooks";
import { loc } from "../lib/format";
import LangSwitch from "./LangSwitch";

export default function ShopLayout() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const settings = useSettings().data;
  const cats = useCategories().data || [];
  const cart = useCart().data;
  const [q, setQ] = useState(sp.get("q") || "");
  const [menu, setMenu] = useState(false);
  useEffect(() => { setQ(sp.get("q") || ""); }, [sp]);

  const storeName = settings?.storeName || "Rohan Food and Consumer";
  const submit = (e) => { e.preventDefault(); nav(`/products${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`); };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur no-print">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2 sm:gap-4">
          <Link to="/" className="flex shrink-0 items-center gap-2 text-lg font-bold text-brand-700">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-700 text-sm text-white">MR</span>
            <span className="hidden sm:inline">{storeName}</span>
          </Link>
          <form onSubmit={submit} className="flex-1" role="search">
            <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("h.search", "Search products…")} aria-label={t("h.search", "Search products…")} />
          </form>
          <LangSwitch />
          <Link to="/cart" className="relative rounded-lg p-2 hover:bg-slate-100" aria-label={t("h.cart", "Cart")}>
            <span className="text-xl" aria-hidden="true">🛒</span>
            {cart?.itemCount > 0 && <span className="absolute -right-0.5 -top-0.5 min-w-[1.1rem] rounded-full bg-red-600 px-1 text-center text-[11px] font-bold text-white">{cart.itemCount}</span>}
          </Link>
          {user ? (
            <div className="relative">
              <button className="btn-outline btn-sm" onClick={() => setMenu((m) => !m)} aria-expanded={menu}>👤 <span className="hidden max-w-[6rem] truncate sm:inline">{user.name}</span></button>
              {menu && (
                <div className="absolute right-0 mt-2 w-44 overflow-hidden rounded-lg border border-slate-200 bg-white text-sm shadow-lg" onClick={() => setMenu(false)}>
                  {user.role === "admin" && <Link className="block px-4 py-2 hover:bg-slate-50" to="/admin">{t("h.admin", "Admin panel")}</Link>}
                  <Link className="block px-4 py-2 hover:bg-slate-50" to="/orders">{t("h.orders", "My orders")}</Link>
                  <Link className="block px-4 py-2 hover:bg-slate-50" to="/account">{t("h.account", "My account")}</Link>
                  <button className="block w-full px-4 py-2 text-left text-red-600 hover:bg-slate-50" onClick={async () => { await logout(); nav("/"); }}>{t("h.logout", "Log out")}</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn-primary btn-sm">{t("h.login", "Log in")}</Link>
          )}
        </div>
        {cats.length > 0 && (
          <nav className="border-t border-slate-100" aria-label="Categories">
            <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 py-1.5 text-sm">
              <NavLink to="/products" end className="whitespace-nowrap rounded-full px-3 py-1 hover:bg-slate-100">{t("h.all", "All products")}</NavLink>
              {cats.map((c) => <NavLink key={c._id} to={`/products?category=${c.slug}`} className="whitespace-nowrap rounded-full px-3 py-1 hover:bg-slate-100">{loc(c.name, lang)}</NavLink>)}
            </div>
          </nav>
        )}
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-5"><Outlet /></main>
      <footer className="border-t border-slate-200 bg-white no-print">
        <div className="mx-auto grid max-w-6xl gap-4 px-3 py-6 text-sm text-slate-600 sm:grid-cols-3">
          <div><div className="font-bold text-slate-800">{storeName}</div>{settings?.storeAddress && <p className="mt-1">{settings.storeAddress}</p>}</div>
          <div>
            {settings?.contactPhone && <p>📞 <a href={`tel:${settings.contactPhone}`} className="hover:underline">{settings.contactPhone}</a></p>}
            {settings?.contactEmail && <p>✉️ <a href={`mailto:${settings.contactEmail}`} className="hover:underline">{settings.contactEmail}</a></p>}
          </div>
          <div className="flex flex-wrap gap-3">
            {Object.entries(settings?.socialLinks || {}).filter(([, u]) => u).map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="font-medium capitalize text-brand-700 hover:underline">{n}</a>)}
          </div>
        </div>
        <div className="border-t border-slate-100 py-3 text-center text-xs text-slate-400">© {new Date().getFullYear()} {storeName}</div>
      </footer>
    </div>
  );
}
