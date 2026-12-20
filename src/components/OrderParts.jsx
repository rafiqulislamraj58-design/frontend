import { useTranslation } from "react-i18next";
import { fmtDate, loc, money, STATUS } from "../lib/format";
import { Img, PayBadge, StatusBadge } from "./ui";
import { AddressText } from "./AddressForm";

export function OrderItems({ order }) {
  const { i18n } = useTranslation();
  return (
    <ul className="divide-y">
      {order.items.map((i, idx) => (
        <li key={idx} className="flex gap-3 py-3">
          <Img src={i.image} alt={loc(i.productName, i18n.language)} className="h-14 w-14 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1 text-sm">
            <div className="font-semibold">{loc(i.productName, i18n.language)}</div>
            <div className="text-slate-500">{i.variantLabel} · {money(i.unitPrice)} × {i.quantity}</div>
          </div>
          <div className="text-sm font-bold">{money(i.totalPrice)}</div>
        </li>
      ))}
    </ul>
  );
}

export function OrderTotals({ order }) {
  const { t } = useTranslation();
  return (
    <div className="space-y-1 text-sm">
      <div className="flex justify-between"><span>{t("c.sub", "Subtotal")}</span><span>{money(order.subtotal)}</span></div>
      <div className="flex justify-between"><span>{t("c.del", "Delivery charge")}</span><span>{order.deliveryCharge ? money(order.deliveryCharge) : t("c.free", "Free")}</span></div>
      <div className="flex justify-between border-t pt-1 text-base font-bold"><span>{t("c.total", "Total")}</span><span>{money(order.totalAmount)}</span></div>
      <div className="flex items-center justify-between pt-1"><span>{t("od.payment", "Payment")}: Cash on Delivery</span><PayBadge status={order.paymentStatus} /></div>
    </div>
  );
}

export function Timeline({ order }) {
  const { t, i18n } = useTranslation();
  const hist = [...(order.statusHistory || [])].reverse();
  return (
    <ol className="space-y-3 border-l-2 border-slate-200 pl-4">
      {hist.map((h, i) => (
        <li key={i} className="relative">
          <span className="absolute -left-[1.4rem] top-1 h-3 w-3 rounded-full bg-brand-600 ring-4 ring-white" />
          <div className="flex flex-wrap items-center gap-2"><StatusBadge status={h.status} /><span className="text-xs text-slate-500">{fmtDate(h.at, i18n.language)}</span></div>
          {h.note && <p className="mt-0.5 text-sm text-slate-600">{h.note}</p>}
        </li>
      ))}
      {!hist.length && <li className="text-sm text-slate-500">{t("od.nohist", "No history")}</li>}
    </ol>
  );
}

export function OrderSummaryBlocks({ order }) {
  const { t } = useTranslation();
  return (
    <>
      <section className="card p-4"><h2 className="mb-2 font-bold">{t("od.items", "Items")}</h2><OrderItems order={order} /><div className="mt-3 border-t pt-3"><OrderTotals order={order} /></div></section>
      <section className="card p-4"><h2 className="mb-2 font-bold">{t("od.ship", "Delivery address")}</h2><AddressText a={order.shippingAddress} />{order.note && <p className="mt-3 rounded-lg bg-slate-50 p-2 text-sm"><b>{t("od.note", "Customer note")}:</b> {order.note}</p>}</section>
      {order.rejectionReason && <section className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm"><b className="text-red-700">{t("od.reason", "Rejection reason")}:</b> {order.rejectionReason}</section>}
      <section className="card p-4"><h2 className="mb-3 font-bold">{t("od.timeline", "Status timeline")}</h2><Timeline order={order} /></section>
    </>
  );
}

export { STATUS };
