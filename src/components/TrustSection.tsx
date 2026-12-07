"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";

interface TrustItem {
  key: "local" | "profiles" | "contact" | "support";
  title: string;
  description: string;
}

const TRUST_ITEMS: TrustItem[] = [
  {
    key: "local",
    title: "Search by service and neighborhood",
    description:
      "Start with what you need, then choose your city and area to see professionals nearby.",
  },
  {
    key: "profiles",
    title: "Read profiles before you call",
    description:
      "See the service, description and location each professional chooses to share.",
  },
  {
    key: "contact",
    title: "Talk to the person directly",
    description:
      "Reach out by phone, message or WhatsApp and agree on the details together.",
  },
  {
    key: "support",
    title: "A team you can ask",
    description:
      "If something is unclear, the Khadamat team is one message away.",
  },
];

export default function TrustSection() {
  const { t, ready } = useTranslation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevents Next.js SSR/client hydration mismatch when locale differs from fallback
  const translate = (key: string, fallback: string) =>
    mounted && ready ? t(key, fallback) : fallback;

  return (
    <section
      aria-labelledby="trust-section-heading"
      className="border-b border-line/70 bg-white py-20 sm:py-24 lg:py-28 dark:border-white/10 dark:bg-[#14111b]"
    >
      <div className="section-shell">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
          <div className="max-w-md lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">
              {translate("home.trust.eyebrow", "Why Khadamat")}
            </p>
            <h2
              id="trust-section-heading"
              className="mt-5 font-display text-[2.35rem] font-medium leading-[1.08] text-ink sm:text-5xl dark:text-white"
            >
              {translate(
                "home.trust.title",
                "A simpler, more human way to find local help."
              )}
            </h2>
            <p className="mt-5 text-[15px] leading-7 text-muted dark:text-slate-400">
              {translate(
                "home.trust.description",
                "No noise and no invented ratings. Just the information you need to choose a professional and start a conversation."
              )}
            </p>
            <Link
              href="/how-it-works"
              className="group mt-7 inline-flex items-center gap-2 text-sm font-semibold text-ink transition-colors hover:text-brand-700 dark:text-white dark:hover:text-brand-300"
            >
              <span>
                {translate("home.trust.link", "See how Khadamat works")}
              </span>
              <ArrowRight
                className="size-4 transition-transform duration-200 ltr:group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>

          <ol className="border-t border-line dark:border-white/10">
            {TRUST_ITEMS.map((item, index) => (
              <li
                key={item.key}
                className="grid grid-cols-[2.25rem_1fr] gap-4 border-b border-line py-6 sm:grid-cols-[3rem_1fr] sm:gap-6 sm:py-7 dark:border-white/10"
              >
                <span
                  aria-hidden="true"
                  className="font-display text-[13px] font-medium tabular-nums text-clay"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-ink dark:text-white">
                    {translate(
                      `home.trust.items.${item.key}.title`,
                      item.title
                    )}
                  </h3>
                  <p className="mt-1.5 max-w-lg text-sm leading-7 text-muted dark:text-slate-400">
                    {translate(
                      `home.trust.items.${item.key}.description`,
                      item.description
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}