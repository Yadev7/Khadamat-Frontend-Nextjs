"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

interface FaqItem {
  key: string;
  question: string;
  answer: string;
}

const FAQS: readonly FaqItem[] = [
  {
    key: "1",
    question: "What is Khadamat?",
    answer:
      "Khadamat is a local services directory that helps people in Morocco discover professionals by service, city and neighborhood. You can open a profile and contact the professional directly.",
  },
  {
    key: "2",
    question: "How do I find a professional?",
    answer:
      "Start with a service, then choose your city and neighborhood. Browse the profiles that appear, open the one that fits your needs and use the contact options shown on the profile.",
  },
  {
    key: "3",
    question: "How do I book or arrange a service?",
    answer:
      "Khadamat does not process bookings or payments. You arrange the details directly with the professional by phone, message or WhatsApp.",
  },
  {
    key: "4",
    question: "Can I compare professionals?",
    answer:
      "Yes. Open the profiles in your search results to compare the service, description and location each professional chooses to share before you get in touch.",
  },
  {
    key: "5",
    question: "How do I become a professional on Khadamat?",
    answer:
      "Use the Become a Professional page to submit your details. The Khadamat team reviews applications and follows up with the next steps.",
  },
  {
    key: "6",
    question: "How do I leave feedback or report an issue?",
    answer:
      "Where a rating or report action is available on a profile or search result, use it to share your feedback. For anything else, contact the Khadamat team through the contact page.",
  },
] as const;

export default function FaqSection() {
  const { t, ready } = useTranslation();
  const [openKey, setOpenKey] = useState<string | null>("1");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const translate = (key: string, fallback: string) =>
    mounted && ready ? t(key, fallback) : fallback;

  return (
    <section
      aria-labelledby="faq-section-heading"
      className="border-b border-line/70 bg-canvas py-20 sm:py-24 lg:py-28 dark:border-white/10 dark:bg-[#0e0b14]"
    >
      <div className="section-shell">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">
              {translate("home.faq.eyebrow", "Questions and answers")}
            </p>
            <h2
              id="faq-section-heading"
              className="mt-5 font-display text-[2.35rem] font-medium leading-[1.08] text-ink sm:text-5xl dark:text-white"
            >
              {translate(
                "home.faq.title",
                "Good to know before you reach out."
              )}
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-muted dark:text-slate-400">
              {translate(
                "home.faq.description",
                "A quick look at how Khadamat works today. If your question is not here, the team is happy to help."
              )}
            </p>

            <div className="mt-8 border-t border-line pt-5 dark:border-white/10">
              <p className="text-sm font-semibold text-ink dark:text-white">
                {translate("home.faq.contact_title", "Still have a question?")}
              </p>
              <p className="mt-1.5 max-w-sm text-sm leading-6 text-muted dark:text-slate-400">
                {translate(
                  "home.faq.contact_text",
                  "Send the Khadamat team a message and we will get back to you."
                )}
              </p>
              <Link
                href="/contact"
                className="group mt-3 inline-flex items-center gap-1.5 border-b border-ink/20 pb-1 text-sm font-semibold text-ink transition-colors hover:border-brand-600 hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 dark:border-white/20 dark:text-white dark:hover:border-brand-300 dark:hover:text-brand-300"
              >
                <span>{translate("home.faq.contact_button", "Contact us")}</span>
                <ArrowUpRight
                  className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 ltr:group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <div className="border-t border-line dark:border-white/10">
            {FAQS.map((faq) => {
              const isOpen = openKey === faq.key;
              return (
                <div
                  key={faq.key}
                  className="border-b border-line dark:border-white/10"
                >
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenKey(isOpen ? null : faq.key)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${faq.key}`}
                      id={`faq-trigger-${faq.key}`}
                      className="group flex w-full cursor-pointer items-start justify-between gap-6 py-6 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:py-7"
                    >
                      <span className="text-base font-semibold leading-6 text-ink transition-colors group-hover:text-brand-700 sm:text-[17px] dark:text-white dark:group-hover:text-brand-300">
                        {translate(
                          `home.faq.items.${faq.key}.question`,
                          faq.question
                        )}
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-line text-muted transition-colors group-hover:border-brand-200 group-hover:text-brand-700 dark:border-white/15 dark:text-slate-400 dark:group-hover:border-brand-500/40 dark:group-hover:text-brand-300"
                      >
                        {isOpen ? (
                          <Minus className="size-3.5" />
                        ) : (
                          <Plus className="size-3.5" />
                        )}
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`faq-panel-${faq.key}`}
                    role="region"
                    aria-labelledby={`faq-trigger-${faq.key}`}
                    aria-hidden={!isOpen}
                    inert={!isOpen}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-6 pe-10 text-sm leading-7 text-muted sm:pb-7 dark:text-slate-400">
                        {translate(
                          `home.faq.items.${faq.key}.answer`,
                          faq.answer
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}