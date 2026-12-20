import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, errorMessage, statusOf, unwrap } from "../../lib/api";
import { loc, money } from "../../lib/format";
import { useCart } from "../../lib/hooks";
import { useToast } from "../../context/Toast";
import { Boundary, Empty, Img, Qty, RowSkeletons, useTitle } from "../../components/ui";

export default function Cart() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  useTitle(t("h.cart", "Cart"));
  const toast = useToast();
  const nav = useNavigate();
  const qc = useQueryClient();
  const q = useCart();
  const onErr = (e) => { toast.error(errorMessage(e, t)); if (statusOf(e) === 409) qc.invalidateQueries({ queryKey: ["cart"] }); };
  const setCart = (c) => qc.setQueryData(["cart"], c);
  const upd = useMutation({ mutationFn: async ({ id, quantity }) => unwrap(await api.patch(`/cart/items/${id}`, { quantity })), onSuccess: setCart, onError: onErr });
  const del = useMutation({ mutationFn: async (id) => unwrap(await api.delete(`/cart/items/${id}`)), onSuccess: setCart, onError: onErr });
  const busy = upd.isPending || del.isPending;

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">{t("h.cart", "Cart")}</h1>
      <Boundary q={q} skeleton={<RowSkeletons n={3} />} isEmpty={(d) => !d.items.length}
        empty={<Empty title={t("c.empty", "Your cart is empty")} action={<Link className="btn-primary" to="/products">{t("home.shop", "Shop now")}</Link>} />}>
        {(c) => (
          <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
            <div className="space-y-3">
              {c.items.map((i) => {
                const bad = !i.available || i.insufficientStock;
                return (
                  <div key={i.itemId} className={`card flex gap-3 p-3 ${bad ? "border-red-300 bg-red-50/40" : ""}`}>
                    <Img src={i.image} alt={loc(i.name, lang)} className="h-20 w-20 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      {i.slug ? <Link to={`/products/${i.slug}`} className="line-clamp-2 font-semibold hover:underline">{loc(i.name, lang)}</Link> : <span className="font-semibold">{t("c.gone", "Unavailable product")}</span>}
                      <div className="text-xs text-slate-500">{i.variantLabel}</div>
                      <div className="mt-1 text-sm">{money(i.unitPrice)}{i.originalPrice > i.unitPrice && <span className="ml-2 text-xs text-slate-400 line-through">{money(i.originalPrice)}</span>}</div>
                      {!i.available && <p className="mt-1 text-xs font-semibold text-red-600">{t("c.unavail", "No longer available — please remove it")}</p>}
                      {i.insufficientStock && <p className="mt-1 text-xs font-semibold text-red-600">{t("c.insuff", "Only {{n}} in stock — reduce the quantity", { n: i.stock })}</p>}
                      <div className="mt-2 flex items-center justify-between">
                        {i.available ? <Qty value={i.quantity} max={i.stock} disabled={busy} onChange={(n) => upd.mutate({ id: i.itemId, quantity: n })} /> : <span />}
                        <div className="flex items-center gap-3">
                          <span className="font-bold">{money(i.lineTotal)}</span>
                          <button className="text-sm font-medium text-red-600 hover:underline" disabled={busy} onClick={() => del.mutate(i.itemId)}>{t("c.remove", "Remove")}</button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <aside className="card h-fit space-y-2 p-4 text-sm">
              <h2 className="mb-1 text-base font-bold">{t("c.summary", "Order summary")}</h2>
              <Row k={t("c.sub", "Subtotal")} v={money(c.subtotal)} />
              <Row k={t("c.del", "Delivery charge")} v={c.deliveryCharge ? money(c.deliveryCharge) : t("c.free", "Free")} />
              <div className="border-t pt-2"><Row k={<b>{t("c.total", "Total")}</b>} v={<b className="text-lg">{money(c.total)}</b>} /></div>
              {c.freeDeliveryThreshold > 0 && c.subtotal < c.freeDeliveryThreshold && <p className="rounded-lg bg-brand-50 p-2 text-xs text-brand-800">🚚 {t("c.addfree", "Add {{amt}} more for free delivery", { amt: money(c.freeDeliveryThreshold - c.subtotal) })}</p>}
              {!c.canCheckout && <p className="text-xs font-semibold text-red-600">{t("c.fix", "Fix the highlighted items to continue.")}</p>}
              <button className="btn-primary w-full py-2.5" disabled={!c.canCheckout || busy} onClick={() => nav("/checkout")}>{t("c.checkout", "Proceed to checkout")}</button>
            </aside>
          </div>
        )}
      </Boundary>
    </div>
  );
}
const Row = ({ k, v }) => <div className="flex justify-between"><span>{k}</span><span>{v}</span></div>;
