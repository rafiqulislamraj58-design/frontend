import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, unwrap } from "../../lib/api";
import { loc } from "../../lib/format";
import { useCategories, useDebounced } from "../../lib/hooks";
import { Boundary, CardSkeletons, Empty, Pagination, useTitle } from "../../components/ui";
import ProductCard from "../../components/ProductCard";

export default function Products() {
  const { t, i18n } = useTranslation();
  const [sp, setSp] = useSearchParams();
  const cats = useCategories().data || [];
  const get = (k, d = "") => sp.get(k) || d;
  const [q, setQ] = useState(get("q"));
  const dq = useDebounced(q, 400);
  const [minP, setMinP] = useState(get("minPrice"));
  const [maxP, setMaxP] = useState(get("maxPrice"));
  const dMin = useDebounced(minP, 600), dMax = useDebounced(maxP, 600);

  const update = (patch) => {
    const n = new URLSearchParams(sp);
    Object.entries(patch).forEach(([k, v]) => (v === "" || v == null ? n.delete(k) : n.set(k, v)));
    if (!("page" in patch)) n.delete("page");
    setSp(n, { replace: true });
  };
  // debounced text/price inputs -> URL
  useEffect(() => { if (dq !== get("q")) update({ q: dq }); /* eslint-disable-next-line */ }, [dq]);
  useEffect(() => { if (dMin !== get("minPrice") || dMax !== get("maxPrice")) update({ minPrice: dMin, maxPrice: dMax }); /* eslint-disable-next-line */ }, [dMin, dMax]);
  // URL -> inputs (back button / header search)
  useEffect(() => { setQ(get("q")); setMinP(get("minPrice")); setMaxP(get("maxPrice")); /* eslint-disable-next-line */ }, [sp.get("q"), sp.get("minPrice"), sp.get("maxPrice")]);

  const params = { q: get("q"), category: get("category"), minPrice: get("minPrice"), maxPrice: get("maxPrice"), sort: get("sort", "newest"), page: get("page", "1"), limit: 12 };
  const query = useQuery({ queryKey: ["products", params], queryFn: async () => unwrap(await api.get("/products", { params })), placeholderData: (p) => p });
  const cat = cats.find((c) => c.slug === params.category || c._id === params.category);
  useTitle(cat ? loc(cat.name, i18n.language) : t("p.title", "Products"), cat ? loc({ bn: cat.description, en: cat.description }, "en") : t("p.meta", "Browse all products"));

  return (
    <div className="grid gap-5 lg:grid-cols-[230px_1fr]">
      <aside className="card h-fit space-y-4 p-4">
        <div>
          <label className="label" htmlFor="q">{t("p.search", "Search")}</label>
          <input id="q" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("h.search", "Search products…")} />
        </div>
        <div>
          <label className="label" htmlFor="cat">{t("p.cat", "Category")}</label>
          <select id="cat" className="input" value={params.category} onChange={(e) => update({ category: e.target.value })}>
            <option value="">{t("h.all", "All products")}</option>
            {cats.map((c) => <option key={c._id} value={c.slug}>{loc(c.name, i18n.language)}</option>)}
          </select>
        </div>
        <div>
          <span className="label">{t("p.price", "Price (৳)")}</span>
          <div className="flex gap-2">
            <input className="input" inputMode="numeric" placeholder={t("p.min", "Min")} aria-label={t("p.min", "Min")} value={minP} onChange={(e) => setMinP(e.target.value.replace(/\D/g, ""))} />
            <input className="input" inputMode="numeric" placeholder={t("p.max", "Max")} aria-label={t("p.max", "Max")} value={maxP} onChange={(e) => setMaxP(e.target.value.replace(/\D/g, ""))} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="sort">{t("p.sort", "Sort by")}</label>
          <select id="sort" className="input" value={params.sort} onChange={(e) => update({ sort: e.target.value })}>
            <option value="newest">{t("p.s.new", "Newest")}</option>
            <option value="price_asc">{t("p.s.pa", "Price: low to high")}</option>
            <option value="price_desc">{t("p.s.pd", "Price: high to low")}</option>
            <option value="name_asc">{t("p.s.na", "Name: A–Z")}</option>
          </select>
        </div>
        <button className="btn-outline btn-sm w-full" onClick={() => setSp({}, { replace: true })}>{t("p.clear", "Clear filters")}</button>
      </aside>
      <section>
        <h1 className="mb-3 text-xl font-bold">{cat ? loc(cat.name, i18n.language) : t("p.title", "Products")}</h1>
        <Boundary q={query} skeleton={<CardSkeletons n={12} />} isEmpty={(d) => !d.items.length} empty={<Empty title={t("p.none", "No products found")} hint={t("p.nonehint", "Try changing your search or filters.")} />}>
          {(d) => (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{d.items.map((p) => <ProductCard key={p._id} p={p} />)}</div>
              <Pagination pagination={d.pagination} onPage={(n) => { update({ page: String(n) }); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
            </>
          )}
        </Boundary>
      </section>
    </div>
  );
}
