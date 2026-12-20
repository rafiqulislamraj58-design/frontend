import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { allOut, effPrice, loc, minVariant, money } from "../lib/format";
import { Img } from "./ui";

export default function ProductCard({ p }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const v = minVariant(p);
  const out = allOut(p);
  const name = loc(p.name, lang);
  return (
    <Link to={`/products/${p.slug}`} className="card group flex flex-col overflow-hidden transition hover:shadow-md">
      <div className="relative aspect-square overflow-hidden">
        <Img src={p.images?.[0]} alt={name} className="h-full w-full transition group-hover:scale-105" />
        {out && <span className="absolute left-2 top-2 rounded-full bg-slate-800 px-2 py-0.5 text-xs font-semibold text-white">{t("p.out", "Out of stock")}</span>}
        {!out && v && v.discountPrice != null && v.discountPrice < v.price && (
          <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">{Math.round((1 - v.discountPrice / v.price) * 100)}%</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{name}</h3>
        {v && (
          <div className="mt-auto flex flex-wrap items-baseline gap-x-2">
            <span className="font-bold text-brand-700">{money(effPrice(v))}</span>
            {effPrice(v) < v.price && <span className="text-xs text-slate-400 line-through">{money(v.price)}</span>}
            <span className="text-xs text-slate-500">/ {v.label}</span>
          </div>
        )}
      </div>
    </Link>
  );
}
