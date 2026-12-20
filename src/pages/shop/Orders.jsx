import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, unwrap } from "../../lib/api";
import { fmtDate, money, STATUS, STATUS_ORDER } from "../../lib/format";
import { Boundary, Empty, Pagination, RowSkeletons, StatusBadge, useTitle } from "../../components/ui";

export default function Orders() {
  const { t, i18n } = useTranslation();
  useTitle(t("h.orders", "My orders"));
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const q = useQuery({ queryKey: ["myOrders", status, page], queryFn: async () => unwrap(await api.get("/orders/my-orders", { params: { status: status || undefined, page } })), placeholderData: (p) => p });
  const tabs = ["", ...STATUS_ORDER];
  return (
    <div>
      <h1 className="mb-3 text-xl font-bold">{t("h.orders", "My orders")}</h1>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1" role="tablist">
        {tabs.map((s) => (
          <button key={s} role="tab" aria-selected={status === s} onClick={() => { setStatus(s); setPage(1); }} className={`whitespace-nowrap rounded-full border px-3 py-1 text-sm font-medium ${status === s ? "border-brand-700 bg-brand-700 text-white" : "border-slate-300 bg-white"}`}>
            {s ? STATUS[s][i18n.language] : t("common.all", "All")}
          </button>
        ))}
      </div>
      <Boundary q={q} skeleton={<RowSkeletons />} isEmpty={(d) => !d.items.length} empty={<Empty title={t("o.none", "No orders yet")} action={<Link to="/products" className="btn-primary">{t("home.shop", "Shop now")}</Link>} />}>
        {(d) => (
          <>
            <div className="space-y-3">
              {d.items.map((o) => (
                <Link key={o._id} to={`/orders/${o._id}`} className="card flex flex-wrap items-center justify-between gap-2 p-4 transition hover:shadow-md">
                  <div><div className="font-bold">{o.orderNumber}</div><div className="text-xs text-slate-500">{fmtDate(o.createdAt, i18n.language)}</div></div>
                  <div className="font-bold">{money(o.totalAmount)}</div>
                  <StatusBadge status={o.orderStatus} />
                </Link>
              ))}
            </div>
            <Pagination pagination={d.pagination} onPage={setPage} />
          </>
        )}
      </Boundary>
    </div>
  );
}
