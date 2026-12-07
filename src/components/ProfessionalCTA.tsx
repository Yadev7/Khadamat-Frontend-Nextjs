"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";

interface BenefitItem {
  key: "profile" | "visibility" | "contact" | "control";
  text: string;
}

const BENEFITS: readonly BenefitItem[] = [
  {
    key: "profile",
    text: "Create a professional profile with your service and location",
  },
  {
    key: "visibility",
    text: "Help customers in your city find and understand what you offer",
  },
  {
    key: "contact",
    text: "Receive inquiries through the contact details you choose to share",
  },
  {
    key: "control",
    text: "Keep your profile and availability details up to date",
  },
] as const;

export default function ProfessionalCTA() {
  const { t, ready } = useTranslation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const translate = (key: string, fallback: string) =>
    mounted && ready ? t(key, fallback) : fallback;

  return (
    <section
      aria-labelledby="professional-cta-heading"
      className="bg-paper py-20 sm:py-24 lg:py-28 dark:bg-[#1b1623]"
    >
      <div className="section-shell">
        <div className="relative isolate overflow-hidden rounded-[1.5rem] bg-[#1c1524] text-white">
          <div
            className="art-grid-dark absolute inset-0 opacity-50"
            aria-hidden="true"
          />

          <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-16 lg:p-12">
            <figure className="order-2 lg:order-1">
              <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-2xl bg-white/10 sm:max-w-md lg:mx-0 lg:max-w-none">
                <Image
                  src="/become_tasker.png"
                  alt={translate(
                    "home.cta.image_alt",
                    "A professional offering services on Khadamat"
                  )}
                  fill
                  sizes="(min-width: 1024px) 440px, (min-width: 640px) 420px, 100vw"
                  className="photo-warm object-cover"
                />
                <div
                  className="absolute inset-0 bg-linear-to-t from-[#1c1524]/50 via-transparent to-transparent"
                  aria-hidden="true"
                />
              </div>
              <figcaption className="mx-auto mt-3 flex max-w-sm items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.17em] text-white/55 sm:max-w-md lg:mx-0 lg:max-w-none">
                <span className="h-px w-6 bg-clay/60" aria-hidden="true" />
                <span>
                  {translate(
                    "home.cta.image_caption",
                    "Local skills, close to home"
                  )}
                </span>
              </figcaption>
            </figure>

            <div className="order-1 lg:order-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-clay">
                {translate("home.cta.eyebrow", "For professionals")}
              </p>

              <h2
                id="professional-cta-heading"
                className="mt-4 max-w-2xl font-display text-[2.35rem] font-medium leading-[1.08] sm:text-5xl"
              >
                {translate(
                  "home.cta.title",
                  "Your craft deserves to be found."
                )}
              </h2>
              <p className="mt-5 max-w-xl text-[15px] leading-7 text-white/65">
                {translate(
                  "home.cta.description",
                  "Join the Khadamat directory with a clear profile. Customers can discover your service, understand what you offer and contact you directly."
                )}
              </p>

              <ol className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                {BENEFITS.map((benefit, index) => (
                  <li
                    key={benefit.key}
                    className="border-t border-white/12 pt-3.5"
                  >
                    <span
                      aria-hidden="true"
                      className="font-display text-[11px] font-medium tabular-nums text-clay"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="mt-1 text-sm leading-6 text-white/75">
                      {translate(`home.cta.benefits.${benefit.key}`, benefit.text)}
                    </p>
                  </li>
                ))}
              </ol>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/become-tasker"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-paper px-5 text-sm font-semibold text-ink transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>
                    {translate("home.cta.primary", "Become a professional")}
                  </span>
                  <ArrowRight
                    className="size-4 rtl:rotate-180"
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/how-it-works"
                  className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/20 px-5 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>
                    {translate("home.cta.secondary", "See how it works")}
                  </span>
                  <ArrowUpRight
                    className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 ltr:group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}