import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, errorMessage, statusOf, unwrap } from "../../lib/api";
import { loc, money, effPrice } from "../../lib/format";
import { useDebounced } from "../../lib/hooks";
import { useToast } from "../../context/Toast";
import { Boundary, Empty, Img, Modal, Pagination, RowSkeletons, Spinner, Toggle, useTitle } from "../../components/ui";

function StockCell({ p, threshold }) {
  const { t } = useTranslation();
  const toast = useToast();
  const qc = useQueryClient();
  const m = useMutation({
    mutationFn: async ({ vid, stock }) => unwrap(await api.patch(`/products/${p._id}/variants/${vid}/stock`, { stock })),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["adminProducts"] }); qc.invalidateQueries({ queryKey: ["admin-dashboard"] }); toast.success(t("pr.stocksaved", "Stock updated")); },
    onError: (e) => { toast.error(errorMessage(e, t)); qc.invalidateQueries({ queryKey: ["adminProducts"] }); },
  });
  return (
    <div className="space-y-1">
      {p.variants.filter((v) => v.isActive !== false).map((v) => {
        const cls = v.stock <= 0 ? "border-red-400 bg-red-50 text-red-700" : v.stock <= threshold ? "border-orange-400 bg-orange-50 text-orange-700" : "";
        return (
          <label key={v._id} className="flex items-center gap-2 text-xs">
            <span className="w-16 truncate text-slate-500" title={v.label}>{v.label}</span>
            <input key={v.stock} type="number" min="0" defaultValue={v.stock} aria-label={`${v.label} stock`} className={`input w-20 px-2 py-1 ${cls}`}
              onBlur={(e) => { const n = Number(e.target.value); if (Number.isInteger(n) && n >= 0 && n !== v.stock) m.mutate({ vid: v._id, stock: n }); }}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
            {v.stock <= 0 ? <span className="font-semibold text-red-600">{t("p.out", "Out of stock")}</span> : v.stock <= threshold && <span className="font-semibold text-orange-600">{t("pr.low", "Low")}</span>}
          </label>
        );
      })}
    </div>
  );
}

export default function AdminProducts() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  useTitle(t("ad.products", "Products"));
  const toast = useToast();
  const qc = useQueryClient();
  const [sp] = useSearchParams();
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 400);
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [stock, setStock] = useState(sp.get("stock") || "");
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [dq, category, status, stock]);
  const cats = useQuery({ queryKey: ["adminCategories"], queryFn: async () => unwrap(await api.get("/admin/categories")) });
  const params = { q: dq || undefined, category: category || undefined, status: status || undefined, stock: stock || undefined, page, limit: 20 };
  const query = useQuery({ queryKey: ["adminProducts", params], queryFn: async () => unwrap(await api.get("/admin/products", { params })), placeholderData: (p) => p });

  const [del, setDel] = useState(null);
  const [conflict, setConflict] = useState(false);
  const invalidate = () => { qc.invalidateQueries({ queryKey: ["adminProducts"] }); qc.invalidateQueries({ queryKey: ["admin-dashboard"] }); };
  const toggle = useMutation({ mutationFn: async ({ id, isActive }) => unwrap(await api.patch(`/products/${id}`, { isActive })), onSuccess: invalidate, onError: (e) => toast.error(errorMessage(e, t)) });
  const remove = useMutation({
    mutationFn: async ({ id, permanent }) => api.delete(`/products/${id}`, { params: permanent ? { permanent: true } : undefined }),
    onSuccess: () => { toast.success(t("pr.deleted", "Done")); setDel(null); setConflict(false); invalidate(); },
    onError: (e) => { if (statusOf(e) === 409) { setConflict(true); toast.error(errorMessage(e, t)); } else { toast.error(errorMessage(e, t)); setDel(null); } },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-xl font-bold">{t("ad.products", "Products")}</h1><Link to="/admin/products/new" className="btn-primary">+ {t("pr.add", "Add product")}</Link></div>
      <div className="card grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-4">
        <input className="input" placeholder={t("h.search", "Search products…")} aria-label={t("p.search", "Search")} value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" aria-label={t("p.cat", "Category")} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">{t("pr.allcats", "All categories")}</option>
          {(cats.data || []).map((c) => <option key={c._id} value={c._id}>{loc(c.name, lang)}</option>)}
        </select>
        <select className="input" aria-label={t("ao.status", "Status")} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">{t("pr.anystatus", "Any status")}</option><option value="active">{t("pr.active", "Active")}</option><option value="inactive">{t("pr.inactive", "Inactive")}</option>
        </select>
        <select className="input" aria-label={t("pr.stock", "Stock")} value={stock} onChange={(e) => setStock(e.target.value)}>
          <option value="">{t("pr.anystock", "Any stock")}</option><option value="low">{t("pr.lowstock", "Low stock")}</option><option value="out">{t("p.out", "Out of stock")}</option>
        </select>
      </div>
      <Boundary q={query} skeleton={<RowSkeletons />} isEmpty={(d) => !d.items.length} empty={<Empty title={t("p.none", "No products found")} />}>
        {(d) => (
          <>
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500"><tr>{["", t("pr.name", "Name"), t("p.cat", "Category"), t("pr.variants", "Variants"), t("pr.stock", "Stock"), t("pr.active", "Active"), ""].map((h, i) => <th key={i} className="px-3 py-2">{h}</th>)}</tr></thead>
                <tbody className="divide-y">
                  {d.items.map((p) => (
                    <tr key={p._id} className="align-top">
                      <td className="px-3 py-2"><Img src={p.images?.[0]} alt="" className="h-12 w-12 rounded-lg" /></td>
                      <td className="px-3 py-2"><div className="font-semibold">{loc(p.name, lang)}</div><div className="text-xs text-slate-500">{money(effPrice(p.variants[0] || { price: 0 }))}{p.variants.length > 1 && " +"}</div></td>
                      <td className="px-3 py-2">{p.category ? loc(p.category.name, lang) : "—"}</td>
                      <td className="px-3 py-2">{p.variants.length}</td>
                      <td className="px-3 py-2"><StockCell p={p} threshold={d.lowStockThreshold ?? 5} /></td>
                      <td className="px-3 py-2"><Toggle checked={p.isActive} label={t("pr.active", "Active")} disabled={toggle.isPending} onChange={(v) => toggle.mutate({ id: p._id, isActive: v })} /></td>
                      <td className="whitespace-nowrap px-3 py-2 text-sm"><Link className="mr-3 font-medium text-brand-700 hover:underline" to={`/admin/products/${p._id}`}>{t("common.edit", "Edit")}</Link><button className="font-medium text-red-600 hover:underline" onClick={() => { setConflict(false); setDel(p); }}>{t("common.delete", "Delete")}</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={d.pagination} onPage={setPage} />
          </>
        )}
      </Boundary>

      <Modal open={!!del} onClose={() => setDel(null)} title={del ? loc(del.name, lang) : ""}
        footer={<><button className="btn-outline" onClick={() => setDel(null)}>{t("common.cancel", "Cancel")}</button>
          <button className="btn-danger" disabled={remove.isPending} onClick={() => remove.mutate({ id: del._id, permanent: true })}>{t("pr.perm", "Delete permanently")}</button>
          <button className="btn-primary" disabled={remove.isPending} onClick={() => remove.mutate({ id: del._id })}>{remove.isPending && <Spinner className="h-4 w-4" />}{t("pr.deactivate", "Deactivate")}</button></>}>
        <p><b>{t("pr.deactivate", "Deactivate")}:</b> {t("pr.deactinfo", "hides the product from the shop; you can activate it again later.")}</p>
        <p className="mt-2 text-red-700"><b>{t("pr.perm", "Delete permanently")}:</b> {t("pr.perminfo", "removes it for good. This cannot be undone.")}</p>
        {conflict && <p className="mt-3 rounded-lg bg-yellow-50 p-2 text-yellow-800">{t("pr.conflict", "This product has orders, so it can't be deleted permanently. Deactivate it instead.")}</p>}
      </Modal>
    </div>
  );
}
