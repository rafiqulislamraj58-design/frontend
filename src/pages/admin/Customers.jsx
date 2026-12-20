import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, errorMessage, unwrap } from "../../lib/api";
import { fmtDate, money } from "../../lib/format";
import { useDebounced } from "../../lib/hooks";
import { useToast } from "../../context/Toast";
import { Boundary, Confirm, Empty, Pagination, RowSkeletons, StatusBadge, Toggle, useTitle } from "../../components/ui";

function useStatusToggle() {
  const { t } = useTranslation();
  const toast = useToast();
  const qc = useQueryClient();
  const [target, setTarget] = useState(null);
  const m = useMutation({
    mutationFn: async ({ id, isActive }) => unwrap(await api.patch(`/admin/customers/${id}/status`, { isActive })),
    onSuccess: () => { toast.success(t("oa.updated", "Status updated")); setTarget(null); qc.invalidateQueries({ queryKey: ["adminCustomers"] }); qc.invalidateQueries({ queryKey: ["adminCustomer"] }); },
    onError: (e) => { toast.error(errorMessage(e, t)); setTarget(null); },
  });
  const dialog = (
    <Confirm open={!!target} onClose={() => setTarget(null)} busy={m.isPending} danger={target && !target.isActive} onConfirm={() => m.mutate(target)}
      title={target?.isActive ? t("cu.activate", "Activate customer") : t("cu.deactivate", "Deactivate customer")}
      message={target?.isActive ? t("cu.actinfo", "This customer will be able to log in again.") : t("cu.deactinfo", "This customer will no longer be able to log in.")} />
  );
  return { ask: (id, isActive) => setTarget({ id, isActive }), dialog, busy: m.isPending };
}

export default function AdminCustomers() {
  const { t, i18n } = useTranslation();
  useTitle(t("ad.customers", "Customers"));
  const [q, setQ] = useState(""); const dq = useDebounced(q, 400);
  const [status, setStatus] = useState(""); const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [dq, status]);
  const params = { q: dq || undefined, status: status || undefined, page, limit: 20 };
  const query = useQuery({ queryKey: ["adminCustomers", params], queryFn: async () => unwrap(await api.get("/admin/customers", { params })), placeholderData: (p) => p });
  const tg = useStatusToggle();
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">{t("ad.customers", "Customers")}</h1>
      <div className="card grid gap-3 p-3 sm:grid-cols-2">
        <input className="input" placeholder={t("cu.search", "Name, email or phone")} aria-label={t("p.search", "Search")} value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" aria-label={t("ao.status", "Status")} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">{t("pr.anystatus", "Any status")}</option><option value="active">{t("pr.active", "Active")}</option><option value="inactive">{t("pr.inactive", "Inactive")}</option>
        </select>
      </div>
      <Boundary q={query} skeleton={<RowSkeletons />} isEmpty={(d) => !d.items.length} empty={<Empty title={t("cu.none", "No customers found")} />}>
        {(d) => (
          <>
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500"><tr>{[t("pr.name", "Name"), t("a.email", "Email"), t("a.phone", "Mobile"), t("cu.orders", "Orders"), t("cu.spent", "Total spent"), t("pr.active", "Active")].map((h, i) => <th key={i} className="px-3 py-2">{h}</th>)}</tr></thead>
                <tbody className="divide-y">
                  {d.items.map((u) => (
                    <tr key={u._id}>
                      <td className="px-3 py-2 font-semibold"><Link className="text-brand-700 hover:underline" to={`/admin/customers/${u._id}`}>{u.name}</Link></td>
                      <td className="px-3 py-2">{u.email}</td><td className="px-3 py-2">{u.phone || "—"}</td>
                      <td className="px-3 py-2">{u.orderCount}</td><td className="px-3 py-2">{money(u.totalSpent)}</td>
                      <td className="px-3 py-2"><Toggle checked={u.isActive} label={t("pr.active", "Active")} disabled={tg.busy} onChange={(v) => tg.ask(u._id, v)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={d.pagination} onPage={setPage} />
          </>
        )}
      </Boundary>
      {tg.dialog}
    </div>
  );
}

export function AdminCustomerDetail() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const q = useQuery({ queryKey: ["adminCustomer", id], queryFn: async () => unwrap(await api.get(`/admin/customers/${id}`)) });
  useTitle(q.data?.user?.name || t("ad.customers", "Customers"));
  const tg = useStatusToggle();
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link to="/admin/customers" className="text-sm font-semibold text-brand-700 hover:underline">← {t("ad.customers", "Customers")}</Link>
      <Boundary q={q} skeleton={<RowSkeletons n={4} />}>
        {({ user, orders }) => (
          <>
            <section className="card flex flex-wrap items-center justify-between gap-3 p-4">
              <div><h1 className="text-xl font-bold">{user.name}</h1><div className="text-sm text-slate-600">{user.email}</div><div className="text-sm text-slate-600">{user.phone || "—"}</div></div>
              <div className="flex items-center gap-2 text-sm"><span>{t("pr.active", "Active")}</span><Toggle checked={user.isActive} label={t("pr.active", "Active")} disabled={tg.busy} onChange={(v) => tg.ask(user._id, v)} /></div>
            </section>
            <section className="card p-4">
              <h2 className="mb-2 font-bold">{t("d.recent", "Recent orders")}</h2>
              {orders.length ? <ul className="divide-y text-sm">{orders.map((o) => (
                <li key={o._id}><Link to={`/admin/orders/${o._id}`} className="flex flex-wrap items-center justify-between gap-2 py-2 hover:bg-slate-50"><div><b>{o.orderNumber}</b><div className="text-xs text-slate-500">{fmtDate(o.createdAt, i18n.language)}</div></div><div className="flex items-center gap-2"><b>{money(o.totalAmount)}</b><StatusBadge status={o.orderStatus} /></div></Link></li>
              ))}</ul> : <p className="text-sm text-slate-500">{t("o.none", "No orders yet")}</p>}
            </section>
          </>
        )}
      </Boundary>
      {tg.dialog}
    </div>
  );
}
