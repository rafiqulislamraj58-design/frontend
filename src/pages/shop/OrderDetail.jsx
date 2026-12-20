import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, errorMessage, statusOf, unwrap } from "../../lib/api";
import { fmtDate } from "../../lib/format";
import { useSettings } from "../../lib/hooks";
import { useToast } from "../../context/Toast";
import { Boundary, Confirm, RowSkeletons, StatusBadge, useTitle } from "../../components/ui";
import { OrderSummaryBlocks } from "../../components/OrderParts";

export default function OrderDetail() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const qc = useQueryClient();
  const phone = useSettings().data?.contactPhone;
  const [ask, setAsk] = useState(false);
  const q = useQuery({ queryKey: ["order", id], queryFn: async () => unwrap(await api.get(`/orders/${id}`)) });
  useTitle(q.data ? q.data.orderNumber : t("h.orders", "My orders"));
  const cancel = useMutation({
    mutationFn: async () => unwrap(await api.patch(`/orders/${id}/cancel`)),
    onSuccess: (o) => { qc.setQueryData(["order", id], o); qc.invalidateQueries({ queryKey: ["myOrders"] }); setAsk(false); toast.success(t("od.cancelled", "Order cancelled")); },
    onError: (e) => { toast.error(errorMessage(e, t)); setAsk(false); if (statusOf(e) === 409) q.refetch(); },
  });
  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/orders" className="text-sm font-semibold text-brand-700 hover:underline">← {t("h.orders", "My orders")}</Link>
      <Boundary q={q} skeleton={<RowSkeletons n={4} />}>
        {(o) => (
          <div className="mt-3 space-y-4">
            <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
              <div><h1 className="text-xl font-bold">{o.orderNumber}</h1><div className="text-xs text-slate-500">{fmtDate(o.createdAt, i18n.language)}</div></div>
              <StatusBadge status={o.orderStatus} />
            </div>
            <OrderSummaryBlocks order={o} />
            {o.orderStatus === "pending" ? (
              <button className="btn-danger" onClick={() => setAsk(true)}>{t("od.cancel", "Cancel order")}</button>
            ) : !["cancelled", "delivered"].includes(o.orderStatus) && (
              <p className="rounded-lg bg-slate-100 p-3 text-sm">{t("od.contact", "To cancel this order, please contact the store.")} {phone && <a className="font-bold text-brand-700" href={`tel:${phone}`}>{phone}</a>}</p>
            )}
            <Confirm open={ask} onClose={() => setAsk(false)} busy={cancel.isPending} onConfirm={() => cancel.mutate()} title={t("od.cancel", "Cancel order")} message={t("od.cancelq", "Are you sure you want to cancel this order?")} confirmLabel={t("od.cancelyes", "Yes, cancel")} />
          </div>
        )}
      </Boundary>
    </div>
  );
}
