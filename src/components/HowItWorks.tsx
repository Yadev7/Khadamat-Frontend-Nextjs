"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";

type TabType = "client" | "provider";

interface StepItem {
  key: string;
  title: string;
  description: string;
}

const TABS: readonly TabType[] = ["client", "provider"] as const;

const STEPS_BY_TAB: Record<TabType, readonly StepItem[]> = {
  client: [
    {
      key: "1",
      title: "Search by service and location",
      description:
        "Tell us what you need and where. Browse professionals listed in your city or neighborhood.",
    },
    {
      key: "2",
      title: "Compare professional profiles",
      description:
        "Open a profile to see the service, description, location and available contact options.",
    },
    {
      key: "3",
      title: "Contact directly",
      description:
        "Call, message or chat on WhatsApp to agree on the details and timing together.",
    },
  ],
  provider: [
    {
      key: "1",
      title: "Create your professional profile",
      description:
        "Add your service, description and location so customers can find and understand what you offer.",
    },
    {
      key: "2",
      title: "Receive customer inquiries",
      description:
        "Interested customers contact you directly through the contact details you choose to share.",
    },
    {
      key: "3",
      title: "Build your local presence",
      description:
        "Keep your profile up to date and grow your visibility in your city and neighborhood.",
    },
  ],
};

export default function HowItWorks() {
  const { t, i18n, ready } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>("client");
  const [mounted, setMounted] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const translate = (key: string, fallback: string) =>
    mounted && ready ? t(key, fallback) : fallback;

  const currentLang = i18n.resolvedLanguage || i18n.language;
  const isRtl = mounted && i18n.dir(currentLang) === "rtl";

  const steps = STEPS_BY_TAB[activeTab];
  const tabLabels: Record<TabType, string> = {
    client: translate("how_it_works.tabs.client", "For customers"),
    provider: translate("how_it_works.tabs.provider", "For professionals"),
  };

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const currentIndex = TABS.indexOf(activeTab);
    let nextIndex = currentIndex;

    if (event.key === "ArrowRight") {
      nextIndex = isRtl
        ? (currentIndex - 1 + TABS.length) % TABS.length
        : (currentIndex + 1) % TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = isRtl
        ? (currentIndex + 1) % TABS.length
        : (currentIndex - 1 + TABS.length) % TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = TABS.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    setActiveTab(TABS[nextIndex]);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="border-b border-line/70 bg-paper py-20 sm:py-24 lg:py-28 dark:border-white/10 dark:bg-[#1b1623]"
    >
      <div className="section-shell">
        <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">
              {translate("how_it_works.process", "Simple process")}
            </p>
            <h2
              id="how-it-works-heading"
              className="mt-5 font-display text-[2.35rem] font-medium leading-[1.08] text-ink sm:text-5xl dark:text-white"
            >
              {translate(
                "how_it_works.title",
                "From the first search to the right person."
              )}
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-muted dark:text-slate-400">
              {translate(
                "how_it_works.description",
                "Khadamat helps you discover local professionals and start a conversation directly. No account needed to browse."
              )}
            </p>

            <div
              role="tablist"
              aria-label={translate("how_it_works.tabs_label", "Choose a journey")}
              onKeyDown={handleTabKeyDown}
              className="mt-8 flex gap-6 border-b border-ink/15 dark:border-white/15"
            >
              {TABS.map((tab, index) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    type="button"
                    role="tab"
                    id={`how-tab-${tab}`}
                    aria-selected={isActive}
                    aria-controls={`how-panel-${tab}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveTab(tab)}
                    className={`-mb-px min-h-11 cursor-pointer border-b-2 px-0.5 text-start text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 ${
                      isActive
                        ? "border-brand-600 text-ink dark:border-brand-300 dark:text-white"
                        : "border-transparent text-muted hover:text-ink dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    {tabLabels[tab]}
                  </button>
                );
              })}
            </div>

            <Link
              href={activeTab === "client" ? "/search" : "/become-tasker"}
              className="group mt-8 inline-flex items-center gap-2 text-sm font-semibold text-ink transition-colors hover:text-brand-700 dark:text-white dark:hover:text-brand-300"
            >
              <span>
                {activeTab === "client"
                  ? translate("how_it_works.client_cta", "Start exploring services")
                  : translate(
                      "how_it_works.provider_cta",
                      "Create your professional profile"
                    )}
              </span>
              <ArrowRight
                className="size-4 transition-transform duration-200 ltr:group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div
            role="tabpanel"
            id={`how-panel-${activeTab}`}
            aria-labelledby={`how-tab-${activeTab}`}
            tabIndex={0}
            className="border-t border-ink/15 focus-visible:outline-none dark:border-white/15"
          >
            <ol>
              {steps.map(({ key, title, description }, index) => (
                <li
                  key={`${activeTab}-${key}`}
                  className="grid grid-cols-[3rem_1fr] gap-5 border-b border-ink/15 py-6 sm:grid-cols-[4.5rem_1fr] sm:gap-8 sm:py-8 dark:border-white/15"
                >
                  <span
                    aria-hidden="true"
                    className="font-display text-2xl font-light tabular-nums text-clay sm:text-4xl"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold tracking-[-0.01em] text-ink sm:text-xl dark:text-white">
                      {translate(
                        `how_it_works.${activeTab}_steps.${key}.title`,
                        title
                      )}
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-7 text-muted dark:text-slate-400">
                      {translate(
                        `how_it_works.${activeTab}_steps.${key}.description`,
                        description
                      )}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}