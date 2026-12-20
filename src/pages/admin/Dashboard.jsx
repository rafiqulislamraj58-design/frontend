import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, unwrap } from "../../lib/api";
import { fmtDate, money } from "../../lib/format";
import { Boundary, RowSkeletons, StatusBadge, useTitle } from "../../components/ui";

function Chart({ data }) {
  const { t } = useTranslation();
  const max = Math.max(1, ...data.map((d) => d.revenue));
  return (
    <div>
      <div className="flex h-40 items-end gap-2" role="img" aria-label={t("d.chart", "Last 7 days")}>
        {data.map((d) => (
          <div key={d.date} className="flex flex-1 flex-col items-center justify-end gap-1" title={`${d.date}: ${d.orders} · ${money(d.revenue)}`}>
            <span className="text-[10px] text-slate-500">{d.orders}</span>
            <div className="w-full rounded-t bg-brand-600" style={{ height: `${Math.max(3, (d.revenue / max) * 100)}%` }} />
            <span className="text-[10px] text-slate-500">{d.date.slice(5)}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500">{t("d.chartnote", "Bars = revenue, number on top = orders")}</p>
    </div>
  );
}

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  useTitle(t("ad.dash", "Dashboard"));
  const q = useQuery({ queryKey: ["admin-dashboard"], queryFn: async () => unwrap(await api.get("/admin/dashboard")) });
  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">{t("ad.dash", "Dashboard")}</h1>
      <Boundary q={q} skeleton={<RowSkeletons n={4} />}>
        {(d) => {
          const cards = [
            [t("d.today", "Today's orders"), d.todayOrders, "/admin/orders?status="],
            [t("d.pending", "Awaiting approval"), d.pendingOrders, "/admin/orders?status=pending", d.pendingOrders > 0],
            [t("d.total", "Total orders"), d.totalOrders],
            [t("d.rev", "Revenue (delivered + paid)"), money(d.totalRevenue)],
            [t("d.cust", "Customers"), d.totalCustomers, "/admin/customers"],
            [t("d.prod", "Active products"), d.totalProducts, "/admin/products"],
            [t("d.low", "Low-stock variants"), d.lowStockVariants, "/admin/products?stock=low", d.lowStockVariants > 0],
          ];
          return (
            <>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {cards.map(([k, v, to, hot]) => {
                  const body = <><div className="text-xs font-medium text-slate-500">{k}</div><div className={`mt-1 text-2xl font-bold ${hot ? "text-orange-600" : ""}`}>{v}</div></>;
                  return to ? <Link key={k} to={to} className="card p-4 transition hover:shadow-md">{body}</Link> : <div key={k} className="card p-4">{body}</div>;
                })}
              </div>
              <div className="grid gap-5 lg:grid-cols-2">
                <section className="card p-4"><h2 className="mb-3 font-bold">{t("d.chart", "Last 7 days")}</h2>{d.last7Days.length ? <Chart data={d.last7Days} /> : <p className="text-sm text-slate-500">{t("common.nodata", "No data yet")}</p>}</section>
                <section className="card p-4">
                  <h2 className="mb-3 font-bold">{t("d.recent", "Recent orders")}</h2>
                  <ul className="divide-y text-sm">
                    {d.recentOrders.map((o) => (
                      <li key={o._id}><Link to={`/admin/orders/${o._id}`} className="flex flex-wrap items-center justify-between gap-2 py-2 hover:bg-slate-50">
                        <div><div className="font-semibold">{o.orderNumber}</div><div className="text-xs text-slate-500">{o.user?.name} · {fmtDate(o.createdAt, i18n.language)}</div></div>
                        <div className="flex items-center gap-2"><b>{money(o.totalAmount)}</b><StatusBadge status={o.orderStatus} /></div>
                      </Link></li>
                    ))}
                    {!d.recentOrders.length && <li className="py-3 text-slate-500">{t("common.nodata", "No data yet")}</li>}
                  </ul>
                </section>
              </div>
            </>
          );
        }}
      </Boundary>
    </div>
  );
}
