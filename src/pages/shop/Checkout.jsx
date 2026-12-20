import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, errorMessage, statusOf, unwrap } from "../../lib/api";
import { loc, money } from "../../lib/format";
import { useAddresses, useCart } from "../../lib/hooks";
import { useToast } from "../../context/Toast";
import { Boundary, Empty, RowSkeletons, Spinner, useTitle } from "../../components/ui";
import AddressForm, { AddressText } from "../../components/AddressForm";

const newKey = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

export default function Checkout() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  useTitle(t("co.title", "Checkout"));
  const nav = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const cartQ = useCart();
  const addrQ = useAddresses();
  const [picked, setPicked] = useState(null);
  const [adding, setAdding] = useState(false);
  const [note, setNote] = useState("");
  const key = useRef(newKey()); // same key for network retries; renewed after a server answer

  const addAddr = useMutation({
    mutationFn: async (b) => unwrap(await api.post("/addresses", b)),
    onSuccess: (a) => { qc.invalidateQueries({ queryKey: ["addresses"] }); setPicked(a._id); setAdding(false); },
    onError: (e) => toast.error(errorMessage(e, t)),
  });

  const place = useMutation({
    mutationFn: async (addressId) => unwrap(await api.post("/orders", { addressId, note: note.trim() }, { headers: { "Idempotency-Key": key.current } })),
    onSuccess: (order) => { qc.invalidateQueries({ queryKey: ["cart"] }); qc.invalidateQueries({ queryKey: ["myOrders"] }); nav("/order-success", { replace: true, state: { order } }); },
    onError: (e) => {
      if (e.response) key.current = newKey();
      toast.error(errorMessage(e, t));
      if (statusOf(e) === 409 || statusOf(e) === 400) { qc.invalidateQueries({ queryKey: ["cart"] }); nav("/cart"); }
    },
  });

  const addresses = addrQ.data || [];
  const selected = picked || addresses.find((a) => a.isDefault)?._id || addresses[0]?._id;

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">{t("co.title", "Checkout")}</h1>
      <Boundary q={cartQ} skeleton={<RowSkeletons n={3} />} isEmpty={(c) => !c.items.length} empty={<Empty title={t("c.empty", "Your cart is empty")} action={<Link className="btn-primary" to="/products">{t("home.shop", "Shop now")}</Link>} />}>
        {(cart) => (
          <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
            <div className="space-y-5">
              <section className="card p-4">
                <h2 className="mb-3 font-bold">1. {t("co.addr", "Delivery address")}</h2>
                <Boundary q={addrQ} skeleton={<RowSkeletons n={2} />}>
                  {() => (
                    <>
                      {!adding && addresses.length > 0 && (
                        <div className="space-y-2" role="radiogroup">
                          {addresses.map((a) => (
                            <label key={a._id} className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${a._id === selected ? "border-brand-600 bg-brand-50" : "border-slate-200"}`}>
                              <input type="radio" name="addr" className="mt-1 accent-brand-700" checked={a._id === selected} onChange={() => setPicked(a._id)} />
                              <div><AddressText a={a} />{a.isDefault && <span className="mt-1 inline-block rounded bg-brand-100 px-1.5 text-[11px] font-semibold text-brand-800">{t("ad.defaultTag", "Default")}</span>}</div>
                            </label>
                          ))}
                        </div>
                      )}
                      {!adding && <button className="btn-outline btn-sm mt-3" onClick={() => setAdding(true)}>+ {t("ad.add", "Add new address")}</button>}
                      {(adding || addresses.length === 0) && (
                        <div className={addresses.length ? "mt-3 border-t pt-3" : ""}>
                          <AddressForm busy={addAddr.isPending} onCancel={addresses.length ? () => setAdding(false) : undefined} onSubmit={(v) => addAddr.mutateAsync(v)} />
                        </div>
                      )}
                    </>
                  )}
                </Boundary>
              </section>

              <section className="card p-4">
                <h2 className="mb-3 font-bold">2. {t("co.review", "Review order")}</h2>
                <ul className="divide-y text-sm">
                  {cart.items.map((i) => <li key={i.itemId} className="flex justify-between gap-3 py-2"><span>{loc(i.name, lang)} <span className="text-slate-500">({i.variantLabel}) × {i.quantity}</span></span><span className="font-semibold">{money(i.lineTotal)}</span></li>)}
                </ul>
                <label className="label mt-4" htmlFor="note">{t("co.note", "Note for the store")} ({t("common.optional", "optional")})</label>
                <textarea id="note" className="input" rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
                <div className="mt-1 text-right text-xs text-slate-400">{note.length}/300</div>
                <div className="mt-3 rounded-lg border border-brand-200 bg-brand-50 p-3 text-sm font-semibold text-brand-800">💵 {t("co.cod", "Payment: Cash on Delivery")}</div>
              </section>
            </div>

            <aside className="card h-fit space-y-2 p-4 text-sm">
              <h2 className="mb-1 text-base font-bold">{t("c.summary", "Order summary")}</h2>
              <div className="flex justify-between"><span>{t("c.sub", "Subtotal")}</span><span>{money(cart.subtotal)}</span></div>
              <div className="flex justify-between"><span>{t("c.del", "Delivery charge")}</span><span>{cart.deliveryCharge ? money(cart.deliveryCharge) : t("c.free", "Free")}</span></div>
              <div className="flex justify-between border-t pt-2 text-lg font-bold"><span>{t("c.total", "Total")}</span><span>{money(cart.total)}</span></div>
              {!cart.canCheckout && <p className="text-xs font-semibold text-red-600">{t("c.fix", "Fix the highlighted items to continue.")} <Link to="/cart" className="underline">{t("h.cart", "Cart")}</Link></p>}
              <button className="btn-primary w-full py-2.5" disabled={!cart.canCheckout || !selected || adding || place.isPending} onClick={() => place.mutate(selected)}>
                {place.isPending && <Spinner className="h-4 w-4" />}{t("co.place", "Place order")}
              </button>
              {!selected && <p className="text-xs text-slate-500">{t("co.needaddr", "Add a delivery address to continue.")}</p>}
            </aside>
          </div>
        )}
      </Boundary>
    </div>
  );
}
