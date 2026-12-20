import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, errorMessage, unwrap } from "../../lib/api";
import { fmtDate } from "../../lib/format";
import { useToast } from "../../context/Toast";
import { Boundary, RowSkeletons, StatusBadge, useTitle } from "../../components/ui";
import OrderActions from "../../components/OrderActions";
import { OrderSummaryBlocks } from "../../components/OrderParts";

export default function AdminOrderDetail() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const nav = useNavigate();
  const toast = useToast();
  const qc = useQueryClient();
  const key = ["adminOrder", id];
  const q = useQuery({ queryKey: key, queryFn: async () => unwrap(await api.get(`/orders/${id}`)) });
  useTitle(q.data?.orderNumber || t("ad.orders", "Orders"));
  const pay = useMutation({
    mutationFn: async (paymentStatus) => unwrap(await api.patch(`/orders/${id}/payment`, { paymentStatus })),
    onSuccess: (o) => { qc.invalidateQueries({ queryKey: key }); qc.invalidateQueries({ queryKey: ["adminOrders"] }); toast.success(t("oa.updated", "Status updated")); },
    onError: (e) => toast.error(errorMessage(e, t)),
  });
  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/admin/orders" className="text-sm font-semibold text-brand-700 hover:underline no-print">← {t("ad.orders", "Orders")}</Link>
      <Boundary q={q} skeleton={<RowSkeletons n={4} />}>
        {(o) => (
          <div className="mt-3 space-y-4">
            <div className="print-area space-y-4">
              <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div><h1 className="text-xl font-bold">{o.orderNumber}</h1><div className="text-xs text-slate-500">{fmtDate(o.createdAt, i18n.language)}</div></div>
                <StatusBadge status={o.orderStatus} />
              </div>
              <section className="card p-4 text-sm">
                <h2 className="mb-1 font-bold">{t("ao.cust", "Customer")}</h2>
                <div>{o.user?.name}</div><div className="text-slate-600">{o.user?.email}</div><div className="text-slate-600">{o.user?.phone || o.shippingAddress?.phone}</div>
              </section>
              <OrderSummaryBlocks order={o} />
            </div>
            <section className="card space-y-3 p-4 no-print">
              <h2 className="font-bold">{t("od.actions", "Actions")}</h2>
              <OrderActions order={o} size="" onDeleted={() => nav("/admin/orders")} />
              <div className="flex flex-wrap items-center gap-2 border-t pt-3 text-sm">
                <span className="font-medium">{t("od.payment", "Payment")}:</span>
                <button className="btn-outline btn-sm" disabled={pay.isPending || o.orderStatus === "cancelled"} onClick={() => pay.mutate(o.paymentStatus === "paid" ? "unpaid" : "paid")}>
                  {o.paymentStatus === "paid" ? t("od.markunpaid", "Mark as unpaid") : t("od.markpaid", "Mark as paid")}
                </button>
                <button className="btn-outline btn-sm ml-auto" onClick={() => window.print()}>🖨️ {t("od.print", "Print")}</button>
              </div>
            </section>
          </div>
        )}
      </Boundary>
    </div>
  );
}
