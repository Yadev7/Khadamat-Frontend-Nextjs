"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin, RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { publicApi } from "@/api/public-api";

interface Business {
  id: string;
  title: string;
  description: string;
  service: string;
  address: string;
  image: string;
  initial: string;
}

const localize = (business: any, field: string, suffix: string) =>
  business?.[`${field}${suffix}`] ||
  business?.[`${field}Fr`] ||
  business?.[`${field}En`] ||
  "";

const resolveImage = (raw?: string | null) => {
  if (!raw) return "";
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;

  const clean = raw.replace(/\\/g, "/").split("/").pop();
  if (!clean) return "";

  const endpoint = (
    process.env.NEXT_PUBLIC_API_ENDPOINT || "http://localhost:3001/api"
  )
    .replace(/\/$/, "")
    .replace(/\/v1$/, "");

  return `${endpoint}/v1/files/${clean}`;
};

export default function FeaturedProfessionals() {
  const { t, i18n } = useTranslation();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadBusinesses = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const response = await publicApi.get("/v1/businesses", {
        params: {
          page: 1,
          limit: 3,
          relations:
            "service,flyer,contact.address.localisation,localisation",
        },
      });

      const list = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];

      const langSuffix =
        i18n.language.charAt(0).toUpperCase() +
        i18n.language.slice(1).toLowerCase();

      const mapped: Business[] = list.slice(0, 3).map((business: any) => {
        const title =
          localize(business, "name", langSuffix) ||
          t("home.featured.unnamed", "Local professional");
        const address =
          business?.contact?.address?.[`lineAddress${langSuffix}`] ||
          business?.contact?.address?.lineAddressFr ||
          business?.contact?.address?.lineAddressAr ||
          "";

        return {
          id: String(business.id),
          title,
          description:
            localize(business, "shortDesc", langSuffix) ||
            localize(business, "descr", langSuffix) ||
            localize(business, "description", langSuffix),
          service:
            business?.service?.[`nameServ${langSuffix}`] ||
            business?.service?.nameServFr ||
            business?.service?.nameServEn ||
            "",
          address,
          image: resolveImage(business?.flyer?.path || business?.flyer?.url),
          initial: title.charAt(0).toUpperCase(),
        };
      });

      setBusinesses(mapped);
    } catch (err) {
      console.error("Failed to fetch featured professionals:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [i18n.language, t]);

  useEffect(() => {
    loadBusinesses();
  }, [loadBusinesses]);

  const [featured, ...rest] = businesses;

  return (
    <section className="border-b border-line/70 bg-white py-20 sm:py-24 lg:py-28 dark:border-white/10 dark:bg-[#14111b]">
      <div className="section-shell">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">{t("home.featured.eyebrow", "Featured on Khadamat")}</p>
            <h2 className="mt-5 font-display text-[2.35rem] font-medium leading-[1.08] text-ink sm:text-5xl dark:text-white">
              {t(
                "home.featured.title",
                "Meet the people behind the work.",
              )}
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-7 text-muted dark:text-slate-400">
              {t(
                "home.featured.description",
                "Real profiles from the Khadamat directory. Open a profile to see the full details and contact options.",
              )}
            </p>
          </div>

          <Link
            href="/search"
            className="group inline-flex items-center gap-2 self-start border-b border-ink/20 pb-1 text-sm font-semibold text-ink transition-colors hover:border-brand-600 hover:text-brand-700 md:self-auto dark:border-white/20 dark:text-white dark:hover:border-brand-300 dark:hover:text-brand-300"
          >
            {t("home.featured.browse_all", "Browse all professionals")}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
              aria-hidden
            />
          </Link>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="aspect-[4/5] animate-pulse rounded-2xl bg-paper-deep dark:bg-white/10" />
              <div className="mt-5 h-4 w-24 animate-pulse rounded bg-paper-deep dark:bg-white/10" />
              <div className="mt-3 h-8 w-2/3 animate-pulse rounded bg-paper-deep dark:bg-white/10" />
            </div>
            <div className="space-y-4">
              {Array.from({ length: 2 }).map((_, index) => (
                <div key={index} className="flex gap-4 border-b border-line py-4 dark:border-white/10">
                  <div className="size-24 animate-pulse rounded-xl bg-paper-deep dark:bg-white/10" />
                  <div className="flex-1 space-y-3 py-2">
                    <div className="h-3 w-20 animate-pulse rounded bg-paper-deep dark:bg-white/10" />
                    <div className="h-5 w-2/3 animate-pulse rounded bg-paper-deep dark:bg-white/10" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="mt-9 flex flex-col gap-4 rounded-xl border border-line bg-paper/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-white/[0.04]">
            <div>
              <p className="text-sm font-semibold text-ink dark:text-white">
                {t("home.featured.error_title", "Profiles could not be loaded")}
              </p>
              <p className="mt-0.5 text-sm text-muted dark:text-slate-400">
                {t(
                  "home.featured.error",
                  "Please try again, or browse the full directory.",
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={loadBusinesses}
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
            >
              <RotateCcw className="size-4" aria-hidden />
              {t("services_section.retry", "Try again")}
            </button>
          </div>
        ) : businesses.length === 0 ? (
          <div className="mt-9 flex flex-col gap-4 rounded-xl border border-line bg-paper/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-white/[0.04]">
            <div>
              <p className="text-sm font-semibold text-ink dark:text-white">
                {t(
                  "home.featured.empty_title",
                  "No professional profiles yet",
                )}
              </p>
              <p className="mt-0.5 text-sm text-muted dark:text-slate-400">
                {t(
                  "home.featured.empty_description",
                  "Try searching by service or city to see everyone available on Khadamat.",
                )}
              </p>
            </div>
            <Link
              href="/search"
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              {t("home.featured.start_search", "Start a search")}
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
            </Link>
          </div>
        ) : (
          <div
            className={`mt-10 grid gap-10 lg:gap-14 ${
              rest.length > 0
                ? "lg:grid-cols-[1.1fr_0.9fr]"
                : "lg:max-w-2xl"
            }`}
          >
            {featured && (
              <Link
                href={`/businesses/${featured.id}`}
                className="group block"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-paper-deep dark:bg-white/10">
                  <span className="absolute inset-0 grid place-items-center font-display text-7xl font-medium text-brand-300 dark:text-brand-500/40">
                    {featured.initial}
                  </span>
                  {featured.image && (
                    <img
                      src={featured.image}
                      alt=""
                      loading="eager"
                      decoding="async"
                      className="photo-warm relative size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-ink/45 to-transparent" />
                </div>

                <div className="mt-5">
                  <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted dark:text-slate-400">
                    {featured.service && <span>{featured.service}</span>}
                    {featured.service && featured.address && (
                      <span className="size-0.5 rounded-full bg-ink/20" aria-hidden />
                    )}
                    {featured.address && (
                      <span className="inline-flex min-w-0 items-center gap-1">
                        <MapPin className="size-3 shrink-0" aria-hidden />
                        <span className="truncate">{featured.address}</span>
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-3xl font-medium text-ink transition-colors group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
                    {featured.title}
                  </h3>
                  {featured.description && (
                    <p className="mt-2 line-clamp-2 max-w-lg text-sm leading-6 text-muted dark:text-slate-400">
                      {featured.description}
                    </p>
                  )}
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 dark:text-brand-300">
                    {t("home.featured.view_profile", "View profile")}
                    <ArrowUpRight
                      className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100"
                      aria-hidden
                    />
                  </span>
                </div>
              </Link>
            )}

            {rest.length > 0 && (
              <div className="lg:pt-2">
                {rest.map((business) => (
                  <Link
                    key={business.id}
                    href={`/businesses/${business.id}`}
                    className="group flex gap-4 border-b border-line py-5 first:pt-0 sm:gap-5 dark:border-white/10"
                  >
                    <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-paper-deep sm:size-28 dark:bg-white/10">
                      <span className="absolute inset-0 grid place-items-center font-display text-3xl font-medium text-brand-300 dark:text-brand-500/40">
                        {business.initial}
                      </span>
                      {business.image && (
                        <img
                          src={business.image}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="photo-warm relative size-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 py-0.5">
                      {business.service && (
                        <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted dark:text-slate-400">
                          {business.service}
                        </p>
                      )}
                      <h3 className="mt-1 truncate text-lg font-semibold text-ink transition-colors group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
                        {business.title}
                      </h3>
                      {business.address && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-muted dark:text-slate-400">
                          <MapPin className="size-3 shrink-0" aria-hidden />
                          <span className="truncate">{business.address}</span>
                        </p>
                      )}
                      <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 dark:text-brand-300">
                        {t("home.featured.view_profile", "View profile")}
                        <ArrowUpRight
                          className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100"
                          aria-hidden
                        />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
