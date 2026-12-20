import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, unwrap } from "../../lib/api";
import { loc, money } from "../../lib/format";
import { useCategories, useSettings } from "../../lib/hooks";
import { Boundary, CardSkeletons, Empty, Img, useTitle } from "../../components/ui";
import ProductCard from "../../components/ProductCard";

const useList = (key, params) => useQuery({ queryKey: ["products", key], queryFn: async () => unwrap(await api.get("/products", { params })) });

function Section({ title, q, to }) {
  const { t } = useTranslation();
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">{title}</h2>{to && <Link to={to} className="text-sm font-semibold text-brand-700 hover:underline">{t("common.viewall", "View all")} →</Link>}</div>
      <Boundary q={q} skeleton={<CardSkeletons n={4} />} isEmpty={(d) => !d.items.length} empty={<Empty title={t("p.none", "No products found")} />}>
        {(d) => <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{d.items.map((p) => <ProductCard key={p._id} p={p} />)}</div>}
      </Boundary>
    </section>
  );
}

export default function Home() {
  const { t, i18n } = useTranslation();
  const settings = useSettings().data;
  const cats = useCategories();
  const featured = useList("featured", { featured: true, limit: 8 });
  const latest = useList("latest", { sort: "newest", limit: 8 });
  useTitle(settings?.storeName || "MIS Ruhan Enterprise", t("home.meta", "Fresh products delivered to your door with Cash on Delivery."));
  const free = settings?.freeDeliveryThreshold > 0;
  return (
    <div>
      <div className="rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 px-5 py-8 text-white sm:px-10 sm:py-12">
        <h1 className="text-2xl font-bold sm:text-4xl">{settings?.storeName || "MIS Ruhan Enterprise"}</h1>
        <p className="mt-2 max-w-xl text-brand-100">{t("home.tag", "Quality products, delivered to your door. Pay with Cash on Delivery.")}</p>
        {free && <p className="mt-4 inline-block rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold">🚚 {t("home.free", "Free delivery on orders over {{amt}}", { amt: money(settings.freeDeliveryThreshold) })}</p>}
        <div className="mt-5"><Link to="/products" className="btn bg-white text-brand-800 hover:bg-brand-50">{t("home.shop", "Shop now")}</Link></div>
      </div>

      {cats.data?.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-bold">{t("home.cats", "Categories")}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {cats.data.map((c) => (
              <Link key={c._id} to={`/products?category=${c.slug}`} className="card overflow-hidden text-center transition hover:shadow-md">
                <Img src={c.image} alt={loc(c.name, i18n.language)} className="aspect-[4/3] w-full" />
                <div className="p-2 text-sm font-semibold">{loc(c.name, i18n.language)}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
      {(featured.isLoading || featured.isError || featured.data?.items.length > 0) && <Section title={t("home.featured", "Featured products")} q={featured} to="/products" />}
      <Section title={t("home.new", "New arrivals")} q={latest} to="/products?sort=newest" />
    </div>
  );
}
