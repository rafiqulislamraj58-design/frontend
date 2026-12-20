import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, unwrap } from "../../lib/api";
import { fmtDate, money, STATUS, STATUS_ORDER } from "../../lib/format";
import { useDebounced } from "../../lib/hooks";
import { Boundary, Empty, PayBadge, Pagination, RowSkeletons, StatusBadge, useTitle } from "../../components/ui";
import OrderActions from "../../components/OrderActions";

export default function AdminOrders() {
  const { t, i18n } = useTranslation();
  useTitle(t("ad.orders", "Orders"));
  const [sp, setSp] = useSearchParams();
  const status = sp.has("status") ? sp.get("status") : "pending";
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 400);
  const [pay, setPay] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [status, dq, pay, from, to]);
  const params = { status: status || undefined, q: dq || undefined, paymentStatus: pay || undefined, from: from || undefined, to: to || undefined, page, limit: 20 };
  const query = useQuery({ queryKey: ["adminOrders", params], queryFn: async () => unwrap(await api.get("/orders", { params })), placeholderData: (p) => p });
  const counts = query.data?.statusCounts || {};
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const setStatus = (s) => setSp({ status: s });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">{t("ad.orders", "Orders")}</h1>
      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist">
        {["", ...STATUS_ORDER].map((s) => (
          <button key={s} role="tab" aria-selected={status === s} onClick={() => setStatus(s)} className={`whitespace-nowrap rounded-full border px-3 py-1 text-sm font-medium ${status === s ? "border-brand-700 bg-brand-700 text-white" : "border-slate-300 bg-white"}`}>
            {s ? STATUS[s][i18n.language] : t("common.all", "All")} <span className="opacity-75">({s ? counts[s] || 0 : total})</span>
          </button>
        ))}
      </div>
      <div className="card grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-4">
        <input className="input" placeholder={t("ao.search", "Order no., phone, name")} aria-label={t("ao.search", "Order no., phone, name")} value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" aria-label={t("od.payment", "Payment")} value={pay} onChange={(e) => setPay(e.target.value)}>
          <option value="">{t("ao.anypay", "Any payment")}</option><option value="unpaid">{t("pay.unpaid", "Unpaid")}</option><option value="paid">{t("pay.paid", "Paid")}</option>
        </select>
        <input className="input" type="date" aria-label={t("ao.from", "From")} value={from} onChange={(e) => setFrom(e.target.value)} />
        <input className="input" type="date" aria-label={t("ao.to", "To")} value={to} onChange={(e) => setTo(e.target.value)} />
      </div>
      <Boundary q={query} skeleton={<RowSkeletons />} isEmpty={(d) => !d.items.length} empty={<Empty title={t("ao.none", "No orders found")} />}>
        {(d) => (
          <>
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500"><tr>
                  {[t("ao.no", "Order"), t("ao.cust", "Customer"), t("a.phone", "Mobile"), t("c.total", "Total"), t("od.payment", "Payment"), t("ao.status", "Status"), t("ao.time", "Time"), ""].map((h, i) => <th key={i} className="px-3 py-2">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y">
                  {d.items.map((o) => (
                    <tr key={o._id} className="align-top hover:bg-slate-50">
                      <td className="px-3 py-2 font-semibold"><Link className="text-brand-700 hover:underline" to={`/admin/orders/${o._id}`}>{o.orderNumber}</Link></td>
                      <td className="px-3 py-2">{o.user?.name || o.shippingAddress?.fullName}</td>
                      <td className="px-3 py-2">{o.shippingAddress?.phone}</td>
                      <td className="px-3 py-2 font-semibold">{money(o.totalAmount)}</td>
                      <td className="px-3 py-2"><PayBadge status={o.paymentStatus} /></td>
                      <td className="px-3 py-2"><StatusBadge status={o.orderStatus} /></td>
                      <td className="whitespace-nowrap px-3 py-2 text-xs text-slate-500">{fmtDate(o.createdAt, i18n.language)}</td>
                      <td className="px-3 py-2"><OrderActions order={o} only={["approve", "reject", "delete"]} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={d.pagination} onPage={setPage} />
          </>
        )}
      </Boundary>
    </div>
  );
}
