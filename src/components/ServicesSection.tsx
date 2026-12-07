"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { getServices } from "@/api/services-api";

interface Service {
  id: string;
  title: string;
  description: string;
  image: string;
  fallback: string;
}

const SERVICE_FALLBACKS = [
  "/PlumbingCarlos.png",
  "/HouseCleaningMaria.png",
  "/HandymanPatricia.png",
  "/GardeningJames.png",
];

const getImageUrl = (path?: string) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;

  const endpoint = (
    process.env.NEXT_PUBLIC_API_ENDPOINT || "http://127.0.0.1:3001/api"
  ).replace(/\/$/, "");
  const base = endpoint.replace(/\/api\/?$/, "");

  if (path.startsWith("/")) return `${base}${path}`;
  if (path.startsWith("files/")) return `${base}/${path}`;
  return `${base}/api/v1/files/${path}`;
};

export default function ServicesSection() {
  const { t, i18n } = useTranslation();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadServices = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);
      const data = await getServices({});
      const langSuffix =
        i18n.language.charAt(0).toUpperCase() +
        i18n.language.slice(1).toLowerCase();

      const mapped: Service[] = (Array.isArray(data) ? data : []).map(
        (service: any, index: number) => ({
          id: String(service.id),
          title:
            service[`nameServ${langSuffix}`] ||
            service.nameServFr ||
            service.nameServEn ||
            t("services_section.categories.default_title", "Service"),
          description:
            service[`descr${langSuffix}`] ||
            service.descrFr ||
            service.descrEn ||
            "",
          image: getImageUrl(service.image?.path || service.image?.url),
          fallback: SERVICE_FALLBACKS[index % SERVICE_FALLBACKS.length],
        }),
      );

      setServices(mapped.slice(0, 8));
    } catch (err) {
      console.error("Failed to fetch services:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [i18n.language, t]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const featured = services.slice(0, 2);
  const more = services.slice(2);

  return (
    <section
      id="services"
      className="scroll-mt-24 border-b border-line/70 bg-canvas py-20 sm:py-24 lg:py-28 dark:border-white/10 dark:bg-[#0e0b14]"
    >
      <div className="section-shell">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">{t("services_section.eyebrow", "Explore services")}</p>
            <h2 className="mt-5 font-display text-[2.35rem] font-medium leading-[1.08] text-ink sm:text-5xl dark:text-white">
              {t("services_section.title", "A service for every need.")}
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-7 text-muted dark:text-slate-400">
              {t(
                "services_section.description",
                "Pick a category to see the professionals listed near you across Morocco.",
              )}
            </p>
          </div>

          <Link
            href="/search"
            className="group inline-flex items-center gap-2 self-start border-b border-ink/20 pb-1 text-sm font-semibold text-ink transition-colors hover:border-brand-600 hover:text-brand-700 md:self-auto dark:border-white/20 dark:text-white dark:hover:border-brand-300 dark:hover:text-brand-300"
          >
            {t("services_section.view_all", "Explore all services")}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
              aria-hidden
            />
          </Link>
        </div>

        {loading ? (
          <div className="mt-10" aria-label={t("services_section.loading", "Loading services")}>
            <div className="grid gap-5 lg:grid-cols-2">
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={index}
                  className="aspect-[16/10] animate-pulse rounded-2xl bg-paper-deep dark:bg-white/10"
                />
              ))}
            </div>
            <div className="mt-8 grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 border-b border-line py-4 dark:border-white/10"
                >
                  <div className="size-12 animate-pulse rounded-lg bg-paper-deep dark:bg-white/10" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-paper-deep dark:bg-white/10" />
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="mt-9 flex flex-col gap-4 rounded-xl border border-line bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-white/[0.04]">
            <div>
              <p className="text-sm font-semibold text-ink dark:text-white">
                {t("services_section.error_title", "Services could not be loaded")}
              </p>
              <p className="mt-0.5 text-sm text-muted dark:text-slate-400">
                {t(
                  "services_section.error_description",
                  "Please try again, or explore the search page to browse listings.",
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={loadServices}
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold text-ink transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 dark:border-white/15 dark:text-white dark:hover:bg-white/10"
            >
              <RotateCcw className="size-4" aria-hidden />
              {t("services_section.retry", "Try again")}
            </button>
          </div>
        ) : services.length === 0 ? (
          <div className="mt-9 flex flex-col gap-4 rounded-xl border border-line bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-white/[0.04]">
            <div>
              <p className="text-sm font-semibold text-ink dark:text-white">
                {t("services_section.empty_title", "No services listed yet")}
              </p>
              <p className="mt-0.5 text-sm text-muted dark:text-slate-400">
                {t(
                  "services_section.empty_description",
                  "New services appear here as soon as they are added to Khadamat.",
                )}
              </p>
            </div>
            <Link
              href="/search"
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              {t("services_section.empty_action", "Browse listings")}
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {featured.map((service, index) => (
                <Link
                  key={service.id}
                  href={`/search?service=${service.id}`}
                  className="group relative isolate flex min-h-[220px] flex-col justify-end overflow-hidden rounded-2xl bg-ink p-6 text-white shadow-paper sm:min-h-[360px] sm:p-8"
                >
                  <img
                    src={service.image || service.fallback}
                    alt=""
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className="photo-warm absolute inset-0 -z-20 size-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = service.fallback;
                    }}
                  />
                  <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/55 to-ink/5" />
                  <div className="flex items-end justify-between gap-6">
                    <div className="max-w-md">
                      <h3 className="font-display text-3xl font-medium leading-tight sm:text-[2.2rem]">
                        {service.title}
                      </h3>
                      {service.description && (
                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-white/70">
                          {service.description}
                        </p>
                      )}
                      <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-white">
                        {t("services_section.view", "View professionals")}
                        <ArrowUpRight
                          className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100"
                          aria-hidden
                        />
                      </span>
                    </div>
                    <span className="hidden font-display text-5xl font-light text-white/25 sm:block">
                      0{index + 1}
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            {more.length > 0 && (
              <div className="mt-10">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted dark:text-slate-400">
                  {t("services_section.more", "More services")}
                </p>
                <div className="mt-2 grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
                  {more.map((service) => (
                    <Link
                      key={service.id}
                      href={`/search?service=${service.id}`}
                      className="group flex items-center gap-4 border-b border-line py-4 transition-colors hover:border-brand-200 dark:border-white/10 dark:hover:border-brand-500/40"
                    >
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-paper-deep">
                        <img
                          src={service.image || service.fallback}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="photo-warm size-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = service.fallback;
                          }}
                        />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-ink transition-colors group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
                        {service.title}
                      </span>
                      <ArrowUpRight
                        className="size-4 shrink-0 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-600 rtl:-scale-x-100"
                        aria-hidden
                      />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
