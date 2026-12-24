import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { api, unwrap } from "../../lib/api";
import { loc, money } from "../../lib/format";
import { useCategories, useSettings } from "../../lib/hooks";

import {
  Boundary,
  CardSkeletons,
  Empty,
  Img,
  Skeleton,
  useTitle,
} from "../../components/ui";

import ProductCard from "../../components/ProductCard";

const STORE_NAME = "M/s Rohan Food and Consumer";
const WHATSAPP_NUMBER = "23052955679";
const WHATSAPP_DISPLAY = "+230 5295 5679";

const useProductList = (key, params) => {
  return useQuery({
    queryKey: ["products", key, params],
    queryFn: async () => {
      const response = await api.get("/products", { params });
      return unwrap(response);
    },
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  });
};

function SectionHeading({ title, subtitle, to }) {
  const { t } = useTranslation();

  return (
    <div className="mb-5 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
          {title}
        </h2>

        {subtitle && (
          <p className="mt-1 text-sm leading-6 text-slate-500">
            {subtitle}
          </p>
        )}
      </div>

      {to && (
        <Link
          to={to}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-50 sm:text-sm"
        >
          {t("common.viewall", "View all")}
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}

function Hero({ settings }) {
  const { t } = useTranslation();

  const storeName = settings?.storeName || STORE_NAME;
  const threshold = Number(settings?.freeDeliveryThreshold);

  const hasFreeDelivery =
    Number.isFinite(threshold) && threshold > 0;

  return (
    <section className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-brand-700 via-brand-800 to-slate-950 text-white shadow-xl shadow-brand-900/10">
      <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border-[35px] border-white/[0.04]" />

      <div className="pointer-events-none absolute -bottom-32 right-20 h-72 w-72 rounded-full bg-brand-400/20 blur-3xl" />

      <div className="pointer-events-none absolute bottom-0 left-0 h-40 w-40 rounded-full bg-white/[0.04] blur-2xl" />

      <div className="relative grid items-center gap-10 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.3fr_0.7fr] lg:px-14">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold tracking-wide text-brand-100 backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />

            {t("home.welcome", "WELCOME TO OUR STORE")}
          </div>

          <h1 className="mt-6 text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            {storeName}
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-7 text-brand-100 sm:text-base">
            {t(
              "home.tag",
              "Quality products, delivered to your door. Pay with Cash on Delivery."
            )}
          </p>

          {hasFreeDelivery && (
            <div className="mt-7 inline-flex max-w-full items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
              <span className="text-2xl">🚚</span>

              <div>
                <p className="text-xs font-medium text-brand-100">
                  {t("home.deliveryOffer", "SPECIAL OFFER")}
                </p>

                <p className="mt-1 text-sm font-bold text-white">
                  {t(
                    "home.free",
                    "Free delivery on orders over {{amt}}",
                    { amt: money(threshold) }
                  )}
                </p>
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-brand-800 shadow-md transition duration-200 hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-lg"
            >
              {t("home.shop", "Shop now")}
              <span aria-hidden="true">→</span>
            </Link>

            <Link
              to="/products?sort=newest"
              className="inline-flex items-center justify-center rounded-xl border border-white/25 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              {t("home.explore", "Explore products")}
            </Link>
          </div>
        </div>

        <div className="hidden justify-center lg:flex">
          <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] shadow-inner backdrop-blur-sm xl:h-72 xl:w-72">
            <div className="absolute inset-5 rounded-full border border-dashed border-white/20" />

            <div className="flex h-44 w-44 items-center justify-center rounded-full bg-white/10 text-8xl shadow-2xl xl:h-52 xl:w-52">
              🛍️
            </div>

            <div className="absolute -right-3 top-10 rounded-xl border border-white/15 bg-white px-4 py-3 text-sm font-extrabold text-brand-800 shadow-lg">
              ✨ {t("home.quality", "Quality")}
            </div>

            <div className="absolute -bottom-2 left-0 rounded-xl border border-white/15 bg-white px-4 py-3 text-sm font-extrabold text-brand-800 shadow-lg">
              ❤️ {t("home.service", "Best service")}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CategorySkeletons() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2"
        >
          <Skeleton className="aspect-[4/3] w-full rounded-xl" />
          <Skeleton className="mx-auto mt-3 h-4 w-3/4" />
        </div>
      ))}
    </div>
  );
}

function CategorySection({ query, language }) {
  const { t } = useTranslation();

  return (
    <section className="mt-11">
      <SectionHeading
        title={t("home.cats", "Shop by category")}
        subtitle={t(
          "home.catsSubtitle",
          "Find exactly what you are looking for."
        )}
        to="/products"
      />

      <Boundary
        q={query}
        skeleton={<CategorySkeletons />}
        isEmpty={(data) =>
          !Array.isArray(data) || data.length === 0
        }
        empty={null}
      >
        {(categories) => (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {categories.map((category) => {
              const name = loc(category.name, language);

              return (
                <Link
                  key={category._id}
                  to={`/products?category=${encodeURIComponent(
                    category.slug
                  )}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-900/5"
                >
                  <div className="relative overflow-hidden bg-slate-100">
                    <Img
                      src={category.image}
                      alt={name}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 transition group-hover:opacity-100" />
                  </div>

                  <div className="flex items-center justify-between gap-2 px-3 py-3">
                    <h3 className="truncate text-sm font-bold text-slate-700 transition group-hover:text-brand-700">
                      {name}
                    </h3>

                    <span className="shrink-0 text-xs text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-700">
                      →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </Boundary>
    </section>
  );
}

function ProductSection({
  title,
  subtitle,
  query,
  to,
  showWhenEmpty = true,
}) {
  const { t } = useTranslation();

  if (
    !showWhenEmpty &&
    !query.isLoading &&
    !query.isError &&
    !query.data?.items?.length
  ) {
    return null;
  }

  return (
    <section className="mt-12">
      <SectionHeading
        title={title}
        subtitle={subtitle}
        to={to}
      />

      <Boundary
        q={query}
        skeleton={<CardSkeletons n={8} />}
        isEmpty={(data) =>
          !Array.isArray(data?.items) ||
          data.items.length === 0
        }
        empty={
          <Empty
            title={t("p.none", "No products found")}
            hint={t(
              "p.checklater",
              "Please check again later."
            )}
          />
        }
      >
        {(data) => (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {data.items.map((product) => (
              <ProductCard
                key={product._id}
                p={product}
              />
            ))}
          </div>
        )}
      </Boundary>
    </section>
  );
}

function DeliveryBanner({ settings }) {
  const { t } = useTranslation();

  const threshold = Number(settings?.freeDeliveryThreshold);

  if (
    !Number.isFinite(threshold) ||
    threshold <= 0
  ) {
    return null;
  }

  return (
    <section className="mt-12 overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-teal-50 px-5 py-7 sm:px-8">
      <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-2xl shadow-sm">
            🚚
          </div>

          <div>
            <h3 className="font-extrabold text-emerald-900">
              {t(
                "home.deliveryTitle",
                "Enjoy free delivery!"
              )}
            </h3>

            <p className="mt-1 text-sm leading-6 text-emerald-700">
              {t(
                "home.deliveryDescription",
                "Order above {{amt}} and enjoy free delivery.",
                { amt: money(threshold) }
              )}
            </p>
          </div>
        </div>

        <Link
          to="/products"
          className="shrink-0 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
        >
          {t("home.shop", "Shop now")} →
        </Link>
      </div>
    </section>
  );
}

function WhatsAppContact() {
  const { t } = useTranslation();

  const message = encodeURIComponent(
    `Hello ${STORE_NAME}, I would like to know more about your products.`
  );

  return (
    <section className="relative mt-12 overflow-hidden rounded-3xl border border-green-100 bg-gradient-to-br from-green-50 via-white to-emerald-50 p-6 shadow-sm sm:p-9">
      <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-green-100/60 blur-3xl" />

      <div className="relative flex flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-green-500 text-3xl text-white shadow-lg shadow-green-500/20">
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-9 w-9"
              aria-hidden="true"
            >
              <path d="M20.52 3.48A11.82 11.82 0 0 0 12.1 0C5.5 0 .14 5.36.14 11.96c0 2.11.55 4.17 1.6 5.99L0 24l6.2-1.63a11.96 11.96 0 0 0 5.9 1.55h.01c6.6 0 11.96-5.37 11.96-11.97 0-3.2-1.25-6.2-3.55-8.47ZM12.11 21.9a9.94 9.94 0 0 1-5.07-1.39l-.36-.21-3.68.97.98-3.59-.23-.37a9.91 9.91 0 0 1-1.52-5.35c0-5.49 4.47-9.96 9.97-9.96a9.9 9.9 0 0 1 7.05 2.92 9.9 9.9 0 0 1 2.91 7.05c0 5.5-4.47 9.93-10.05 9.93Zm5.47-7.45c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.67-2.08-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.09 4.49.71.31 1.27.5 1.7.64.71.23 1.36.2 1.87.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
            </svg>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-green-700">
              {t("home.contactLabel", "WE ARE HERE TO HELP")}
            </p>

            <h3 className="mt-1 text-xl font-black text-slate-900 sm:text-2xl">
              {t(
                "home.contactTitle",
                "Contact us on WhatsApp"
              )}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {t(
                "home.contactDescription",
                "Have a question? Send us a message anytime."
              )}
            </p>

            <p className="mt-2 text-lg font-extrabold tracking-wide text-green-700">
              {WHATSAPP_DISPLAY}
            </p>
          </div>
        </div>

        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contact M/s Ruhan Enterprise on WhatsApp"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-green-600/20 transition duration-200 hover:-translate-y-1 hover:bg-green-700 hover:shadow-xl sm:w-auto"
        >
          {t("home.whatsapp", "Chat on WhatsApp")}
          <span className="text-lg" aria-hidden="true">
            →
          </span>
        </a>
      </div>
    </section>
  );
}

export default function Home() {
  const { t, i18n } = useTranslation();

  const settingsQuery = useSettings();
  const categoriesQuery = useCategories();

  const settings = settingsQuery.data;

  const featured = useProductList("featured", {
    featured: true,
    limit: 8,
  });

  const latest = useProductList("latest", {
    sort: "newest",
    limit: 8,
  });

  const storeName = settings?.storeName || STORE_NAME;

  useTitle(
    storeName,
    t(
      "home.meta",
      "Fresh products delivered to your door with Cash on Delivery."
    )
  );

  return (
    <main className="mx-auto max-w-6xl pb-12">
      <Hero settings={settings} />

      <CategorySection
        query={categoriesQuery}
        language={i18n.language}
      />

      <ProductSection
        title={t(
          "home.featured",
          "Featured products"
        )}
        subtitle={t(
          "home.featuredSubtitle",
          "Handpicked products just for you."
        )}
        query={featured}
        to="/products"
        showWhenEmpty={false}
      />

      <DeliveryBanner settings={settings} />

      <ProductSection
        title={t("home.new", "New arrivals")}
        subtitle={t(
          "home.newSubtitle",
          "Discover our latest products."
        )}
        query={latest}
        to="/products?sort=newest"
      />

      <WhatsAppContact />
    </main>
  );
}
