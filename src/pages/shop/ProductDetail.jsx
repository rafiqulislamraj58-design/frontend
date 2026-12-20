import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams, Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, errorMessage, unwrap, statusOf } from "../../lib/api";
import { activeVariants, effPrice, loc, money } from "../../lib/format";
import { useAuth } from "../../context/Auth";
import { useToast } from "../../context/Toast";
import { Boundary, ErrorState, Img, Qty, Skeleton, Spinner, useTitle } from "../../components/ui";

export default function ProductDetail() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { user } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const loc_ = useLocation();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["product", slug], queryFn: async () => unwrap(await api.get(`/products/slug/${slug}`)), retry: (n, e) => statusOf(e) !== 404 && n < 2 });
  const p = q.data;
  const [vid, setVid] = useState(null);
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  useEffect(() => { if (p) { const vs = activeVariants(p); setVid((cur) => (vs.find((v) => v._id === cur) ? cur : (vs.find((v) => v.stock > 0) || vs[0])?._id)); setImg(0); } }, [p]);

  const v = p && activeVariants(p).find((x) => x._id === vid);
  const maxQty = v ? Math.max(1, Math.min(v.stock, 99)) : 1;
  useEffect(() => { setQty((n) => Math.min(n, maxQty)); }, [maxQty]);
  useTitle(p ? loc(p.name, lang) : t("p.title", "Products"), p ? loc(p.description, lang) : "");

  const add = useMutation({
    mutationFn: async () => unwrap(await api.post("/cart/items", { productId: p._id, variantId: v._id, quantity: qty })),
    onSuccess: (cart) => { qc.setQueryData(["cart"], cart); toast.success(t("p.added", "Added to cart")); },
    onError: (e) => { toast.error(errorMessage(e, t)); if (statusOf(e) === 409) qc.invalidateQueries({ queryKey: ["product", slug] }); },
  });
  const onAdd = () => {
    if (!user) return nav(`/login?redirect=${encodeURIComponent(loc_.pathname + loc_.search)}`);
    add.mutate();
  };

  if (q.isLoading) return <div className="grid gap-6 md:grid-cols-2"><Skeleton className="aspect-square w-full" /><div className="space-y-3"><Skeleton className="h-8 w-2/3" /><Skeleton className="h-6 w-1/3" /><Skeleton className="h-24 w-full" /></div></div>;
  if (q.isError) return statusOf(q.error) === 404
    ? <div className="py-16 text-center"><div className="text-5xl">🔍</div><p className="mt-3 font-semibold">{t("p.notfound", "Product not found")}</p><Link className="btn-primary mt-4" to="/products">{t("p.title", "Products")}</Link></div>
    : <ErrorState error={q.error} onRetry={() => q.refetch()} />;

  const images = p.images?.length ? p.images : [""];
  const out = !v || v.stock <= 0;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div>
        <Img src={images[img]} alt={loc(p.name, lang)} className="aspect-square w-full rounded-xl" />
        {images.length > 1 && (
          <div className="mt-2 flex gap-2 overflow-x-auto">
            {images.map((s, i) => <button key={i} onClick={() => setImg(i)} aria-label={`${i + 1}`} className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${i === img ? "border-brand-600" : "border-transparent"}`}><Img src={s} alt="" className="h-full w-full" /></button>)}
          </div>
        )}
      </div>
      <div>
        {p.category && <Link to={`/products?category=${p.category.slug}`} className="text-sm font-semibold text-brand-700 hover:underline">{loc(p.category.name, lang)}</Link>}
        <h1 className="mt-1 text-2xl font-bold">{loc(p.name, lang)}</h1>
        {v && (
          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-brand-700">{money(effPrice(v))}</span>
            {effPrice(v) < v.price && <span className="text-lg text-slate-400 line-through">{money(v.price)}</span>}
          </div>
        )}
        <div className="mt-4">
          <span className="label">{t("p.variant", "Size / pack")}</span>
          <div className="flex flex-wrap gap-2" role="radiogroup">
            {activeVariants(p).map((x) => (
              <button key={x._id} role="radio" aria-checked={x._id === vid} onClick={() => { setVid(x._id); setQty(1); }}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${x._id === vid ? "border-brand-600 bg-brand-50 text-brand-800" : "border-slate-300 bg-white"} ${x.stock <= 0 ? "opacity-50" : ""}`}>
                {x.label}{x.stock <= 0 && ` · ${t("p.out", "Out of stock")}`}
              </button>
            ))}
          </div>
        </div>
        {v && v.stock > 0 && v.stock <= 5 && <p className="mt-3 text-sm font-semibold text-orange-600">{t("p.left", "Only {{n}} left", { n: v.stock })}</p>}
        {out && <p className="mt-3 text-sm font-semibold text-red-600">{t("p.out", "Out of stock")}</p>}
        <div className="mt-5 flex items-center gap-3">
          <Qty value={qty} max={maxQty} onChange={setQty} disabled={out} />
          <button className="btn-primary flex-1 py-2.5" disabled={out || add.isPending} onClick={onAdd}>
            {add.isPending && <Spinner className="h-4 w-4" />}{t("p.add", "Add to cart")}
          </button>
        </div>
        {loc(p.description, lang) && <div className="mt-6"><h2 className="mb-1 font-bold">{t("p.desc", "Description")}</h2><p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">{loc(p.description, lang)}</p></div>}
      </div>
    </div>
  );
}
