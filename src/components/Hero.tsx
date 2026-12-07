"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  LayoutGrid,
  Loader2,
  MapPin,
  Search,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import Image from "next/image";
import { getCities } from "@/api/cities-api";
import { getCityAreas } from "@/api/city-areas-api";
import { getServices } from "@/api/services-api";
import SelectMenu from "./ui/SelectMenu";

export default function HeroSection() {
  const { t, i18n } = useTranslation();
  const router = useRouter();

  const [selectedCityId, setSelectedCityId] = useState("");
  const [selectedZoneId, setSelectedZoneId] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [cities, setCities] = useState<any[]>([]);
  const [zones, setZones] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [filtersLoading, setFiltersLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadFilters = async () => {
      try {
        const [citiesData, zonesData, servicesData] = await Promise.all([
          getCities(),
          getCityAreas(),
          getServices({}),
        ]);

        if (cancelled) return;

        const langSuffix =
          i18n.language.charAt(0).toUpperCase() +
          i18n.language.slice(1).toLowerCase();
        const getData = (res: any) => (Array.isArray(res) ? res : res?.data || []);

        setCities(
          getData(citiesData).map((city: any) => ({
            ...city,
            displayName:
              city[`name${langSuffix}`] || city.nameFr || city.nameEn || "",
          })),
        );

        setZones(
          getData(zonesData).map((zone: any) => ({
            ...zone,
            displayName:
              zone[`name${langSuffix}`] || zone.nameFr || zone.nameEn || "",
            cityId: zone.city?.id || zone.cityId,
          })),
        );

        setServices(
          getData(servicesData).map((service: any) => ({
            ...service,
            displayName:
              service[`nameServ${langSuffix}`] ||
              service.nameServFr ||
              service.nameServEn ||
              "",
          })),
        );
      } catch (err) {
        console.error("Could not load homepage filters:", err);
      } finally {
        if (!cancelled) setFiltersLoading(false);
      }
    };

    loadFilters();
    return () => {
      cancelled = true;
    };
  }, [i18n.language]);

  const filteredZones = useMemo(() => {
    if (!selectedCityId) return [];
    return zones.filter(
      (zone) => String(zone.cityId) === String(selectedCityId),
    );
  }, [selectedCityId, zones]);

  const handleCityChange = (cityId: string) => {
    setSelectedCityId(cityId);
    setSelectedZoneId("");
    setError("");
  };

  const handleSearch = () => {
    if (!selectedCityId && !selectedZoneId && !selectedServiceId) {
      setError(t("hero.search_error", "Choose a service or city to start."));
      return;
    }

    setError("");
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCityId) params.set("cityId", selectedCityId);
    if (selectedZoneId) params.set("zoneId", selectedZoneId);
    if (selectedServiceId) params.set("service", selectedServiceId);
    router.push(`/search?${params.toString()}`);
  };

  const popularServices = services.slice(0, 4);
  const trustPoints = ["1", "2", "3"];

  return (
    <section className="relative isolate overflow-hidden bg-paper dark:bg-[#14111b]">
      <div className="art-grid absolute inset-0 opacity-60 dark:art-grid-dark" aria-hidden />
      <div
        className="absolute -end-24 top-10 size-[24rem] rounded-full bg-brand-200/35 blur-[110px]"
        aria-hidden
      />
      <div
        className="absolute -start-24 bottom-0 size-[20rem] rounded-full bg-clay/10 blur-[100px]"
        aria-hidden
      />

      <div className="section-shell relative">
        <div className="grid gap-12 pb-10 pt-12 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16 lg:pb-16 lg:pt-20">
          <div className="max-w-xl">
            <p className="eyebrow">
              {t("hero.eyebrow", "Des professionnels locaux, près de chez vous")}
            </p>

            <h1 className="mt-5 font-display text-[2.75rem] font-medium leading-[1.02] text-ink sm:text-6xl lg:text-[3.15rem] dark:text-white">
              <span className="block">
                {t("hero.title_lead", "The right professional,")}{" "}
              </span>
              <span className="mt-1 block font-normal italic text-brand-500 rtl:not-italic dark:text-brand-300">
                {t("hero.title_accent", "right around the corner.")}
              </span>
            </h1>

            <p className="mt-6 max-w-[34rem] text-[17px] leading-8 text-muted dark:text-slate-400">
              {t(
                "hero.subtitle",
                "Browse local services, compare professional profiles and contact the person who fits your needs directly.",
              )}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href="#home-search"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 text-[15px] font-semibold text-white shadow-[0_14px_30px_-16px_rgba(85,56,245,0.9)] transition-colors hover:bg-brand-700"
              >
                {t("hero.find_pro", "Find a professional")}
                <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
              </a>
              <a
                href="/become-tasker"
                className="group inline-flex items-center gap-1.5 border-b border-ink/20 pb-1 text-sm font-semibold text-ink transition-colors hover:border-brand-600 hover:text-brand-700 dark:border-white/20 dark:text-white dark:hover:border-brand-300 dark:hover:text-brand-300"
              >
                {t("hero.join_pro", "Offer my services")}
                <ArrowUpRight
                  className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100"
                  aria-hidden
                />
              </a>
            </div>

            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-ink/10 pt-5 dark:border-white/10">
              {trustPoints.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-2 text-xs font-medium text-muted dark:text-slate-400"
                >
                  <span className="font-display text-[13px] font-semibold text-clay">
                    0{point}
                  </span>
                  {t(
                    `hero.trust_points.${point}`,
                    point === "1"
                      ? "Search by city and neighborhood"
                      : point === "2"
                        ? "Compare real professional profiles"
                        : "Contact professionals directly",
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-[480px] lg:max-w-none">
            <div
              className="absolute -end-4 -top-4 hidden h-40 w-40 border border-brand-600/25 sm:block"
              aria-hidden
            />
            <div className="relative aspect-[6/5] overflow-hidden rounded-[1.35rem] bg-paper-deep shadow-paper">
              <Image
                src="/PlumbingCarlos.png"
                alt={t(
                  "hero.main_image_alt",
                  "A plumbing professional at work",
                )}
                fill
                priority
                sizes="(min-width: 1024px) 520px, 100vw"
                className="photo-warm object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-ink/20 via-transparent to-transparent" />
            </div>

            <div className="absolute -bottom-6 -start-3 w-36 overflow-hidden rounded-2xl border-[5px] border-paper shadow-paper sm:w-44 lg:-start-8 dark:border-[#14111b]">
              <div className="relative aspect-square">
                <Image
                  src="/HouseCleaningMaria.png"
                  alt={t(
                    "hero.secondary_image_alt",
                    "A cleaning professional at home",
                  )}
                  fill
                  sizes="(min-width: 1024px) 176px, 144px"
                  className="photo-warm object-cover"
                />
              </div>
            </div>

            <div className="absolute -bottom-4 end-5 hidden items-center gap-2.5 sm:flex">
              <span className="h-px w-8 bg-brand-600/40" aria-hidden />
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted dark:text-slate-400">
                {t("hero.image_caption", "Khadamat · Maroc")}
              </span>
            </div>
          </div>
        </div>



<div id="home-search" className="relative scroll-mt-24 pb-12 lg:pb-16">
          <div className="rounded-2xl border border-line/80 bg-white/95 p-2 shadow-paper backdrop-blur dark:border-white/10 dark:bg-[#1b1724]/95">
            <div className="grid grid-cols-1 divide-y divide-line lg:grid-cols-3 lg:divide-x lg:divide-y-0 dark:divide-white/10">
              <SelectMenu
                label={t("search.city", "City")}
                icon={<MapPin className="size-4" aria-hidden />}
                options={cities.map((city) => ({
                  id: String(city.id),
                  label: city.displayName,
                }))}
                value={selectedCityId}
                onChange={handleCityChange}
                placeholder={
                  filtersLoading
                    ? t("common.loading", "Loading…")
                    : t("search.select_city", "Select a city")
                }
                emptyText={t("hero.no_cities", "No cities available yet.")}
              />

              <SelectMenu
                label={t("search.zone", "Neighborhood")}
                icon={<LayoutGrid className="size-4" aria-hidden />}
                options={filteredZones.map((zone) => ({
                  id: String(zone.id),
                  label: zone.displayName,
                }))}
                value={selectedZoneId}
                onChange={(value) => {
                  setSelectedZoneId(value);
                  setError("");
                }}
                disabled={!selectedCityId || filtersLoading}
                placeholder={
                  !selectedCityId
                    ? t("hero.choose_city_first", "Choose a city first")
                    : filteredZones.length === 0
                      ? t("hero.no_areas", "No neighborhoods listed")
                      : t("search.select_zone", "Select a neighborhood")
                }
                emptyText={t("hero.no_areas", "No neighborhoods listed")}
              />

              <SelectMenu
                label={t("search.service", "Service")}
                options={services.map((service) => ({
                  id: String(service.id),
                  label: service.displayName,
                }))}
                value={selectedServiceId}
                onChange={(value) => {
                  setSelectedServiceId(value);
                  setError("");
                }}
                placeholder={
                  filtersLoading
                    ? t("common.loading", "Loading…")
                    : t("search.select_service", "Select a service")
                }
                emptyText={t("hero.no_services", "No services available yet.")}
              />
            </div>

            <div className="mt-2 flex flex-col gap-2 border-t border-line/70 pt-2 sm:flex-row sm:justify-end dark:border-white/10">
              <button
                type="button"
                onClick={() => {
                  setSelectedCityId("");
                  setSelectedZoneId("");
                  setSelectedServiceId("");
                  setError("");
                }}
                disabled={
                  loading ||
                  (!selectedCityId && !selectedZoneId && !selectedServiceId)
                }
                className="inline-flex h-12 min-w-[140px] items-center justify-center gap-2 rounded-xl border border-line bg-white px-6 text-sm font-semibold text-ink transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              >
                {t("search.reset", "Reset")}
              </button>

              <button
                type="button"
                onClick={handleSearch}
                disabled={loading}
                className="inline-flex h-12 min-w-[140px] items-center justify-center gap-2 rounded-xl bg-brand-600 px-7 text-sm font-semibold text-white shadow-[0_12px_26px_-14px_rgba(85,56,245,0.9)] transition-colors hover:bg-brand-700 disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  <Search className="size-4" aria-hidden />
                )}
                {t("search.button", "Search")}
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 px-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted dark:text-slate-400">
              {t("hero.popular", "Popular:")}
            </span>
            {popularServices.map((service, index) => (
              <span key={service.id} className="flex items-center gap-3">
                {index > 0 && (
                  <span className="size-0.5 rounded-full bg-ink/20" aria-hidden />
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedServiceId(String(service.id));
                    setError("");
                  }}
                  className={`text-[13px] font-medium transition-colors hover:text-brand-700 ${
                    String(service.id) === selectedServiceId
                      ? "text-brand-700 underline decoration-brand-300 underline-offset-4 dark:text-brand-300"
                      : "text-ink/70 dark:text-slate-300"
                  }`}
                >
                  {service.displayName}
                </button>
              </span>
            ))}
          </div>

          {error && (
            <p
              className="mt-2 flex items-center gap-1.5 px-1 text-sm font-medium text-danger"
              role="alert"
            >
              <span className="grid size-4 place-items-center rounded-full bg-danger/10 text-[10px] font-black">
                !
              </span>
              {error}
            </p>
          )}
        </div>








      </div>
    </section>
  );
}
