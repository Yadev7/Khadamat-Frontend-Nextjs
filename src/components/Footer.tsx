"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { useTranslation } from "react-i18next";

interface FooterNavItem {
  href: string;
  key: string;
  label: string;
}

const EXPLORE_LINKS: readonly FooterNavItem[] = [
  { href: "/", key: "home", label: "Home" },
  { href: "/#services", key: "services", label: "Services" },
  { href: "/search", key: "search", label: "Search" },
  { href: "/how-it-works", key: "how_it_works", label: "How it works" },
] as const;

const PROFESSIONAL_LINKS: readonly FooterNavItem[] = [
  {
    href: "/become-tasker",
    key: "become_pro",
    label: "Become a professional",
  },
  { href: "/about", key: "about", label: "About Khadamat" },
  { href: "/contact", key: "contact", label: "Contact" },
] as const;

export default function Footer() {
  const { t, ready } = useTranslation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const translate = (key: string, fallback: string) =>
    mounted && ready ? t(key, fallback) : fallback;

  const year = new Date().getFullYear();
  const brandTitle = translate("header.title", "Khadamat");
  const email = translate(
    "contact.new_dev_maroc.email",
    "contact@newdevmaroc.com"
  );
  const phoneDisplay = translate(
    "contact.new_dev_maroc.phone",
    "+212 5 35 65 07 57"
  );
  const phoneHref = phoneDisplay.replace(/[^\d+]/g, "");

  return (
    <footer className="bg-[#17131f] text-white">
      <div className="section-shell py-16 lg:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.5fr_0.75fr_0.9fr_1fr] lg:gap-10">
          <div>
            <Link
              href="/"
              className="group inline-flex items-baseline gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay"
              aria-label={`${brandTitle} — ${translate("header.home", "Home")}`}
            >
              <span
                dir="ltr"
                className="font-display text-[30px] font-semibold lowercase leading-none tracking-[-0.03em]"
              >
                khadamat
                <span className="text-clay">.</span>
              </span>
              <span className="hidden text-[9px] font-semibold uppercase tracking-[0.2em] text-white/55 sm:block">
                {translate("header.local_services", "Services locaux")}
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/65">
              {translate(
                "footer.brand.description",
                "A local services directory for Morocco. Discover professionals by service and area, then contact them directly."
              )}
            </p>
            <p className="mt-6 max-w-sm border-t border-white/10 pt-4 text-xs leading-6 text-white/50">
              {translate(
                "footer.direct_note",
                "Khadamat connects customers and professionals directly. Bookings, pricing and payments are agreed between both parties."
              )}
            </p>
          </div>

          <FooterColumn title={translate("footer.columns.explore", "Explore")}>
            {EXPLORE_LINKS.map((link) => (
              <FooterLink key={link.key} href={link.href}>
                {translate(`footer.links.${link.key}`, link.label)}
              </FooterLink>
            ))}
          </FooterColumn>

          <FooterColumn
            title={translate(
              "footer.columns.professionals",
              "For professionals"
            )}
          >
            {PROFESSIONAL_LINKS.map((link) => (
              <FooterLink key={link.key} href={link.href}>
                {translate(`footer.links.${link.key}`, link.label)}
              </FooterLink>
            ))}
          </FooterColumn>

          <div>
            <h3 className="text-[13px] font-semibold text-white/80">
              {translate("footer.columns.contact", "Contact")}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/65">
              <li>
                <a
                  href={`mailto:${email}`}
                  className="flex items-start gap-2.5 rounded transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
                >
                  <Mail
                    className="mt-0.5 size-4 shrink-0 text-clay"
                    aria-hidden="true"
                  />
                  <span dir="ltr" className="break-all">
                    {email}
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${phoneHref}`}
                  className="flex items-start gap-2.5 rounded transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
                >
                  <Phone
                    className="mt-0.5 size-4 shrink-0 text-clay"
                    aria-hidden="true"
                  />
                  <span dir="ltr">{phoneDisplay}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-clay"
                  aria-hidden="true"
                />
                <span>
                  {translate(
                    "contact.new_dev_maroc.address",
                    "2nd Floor No. 7, Rayane Offices, Av St Louis, Fes"
                  )}
                </span>
              </li>
            </ul>
            <Link
              href="/contact"
              className="group mt-5 inline-flex items-center gap-1.5 border-b border-white/20 pb-1 text-sm font-semibold text-white/85 transition-colors hover:border-clay hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay"
            >
              <span>{translate("footer.contact.button", "Contact the team")}</span>
              <ArrowUpRight
                className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 ltr:group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="section-shell flex flex-col items-center justify-between gap-3 py-6 text-center md:flex-row md:text-start">
          <p className="text-xs text-white/50">
            © {year} {brandTitle} ·{" "}
            {translate("footer.bottom.rights", "All rights reserved.")} ·{" "}
            <a
              href="https://newdevmaroc.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/70 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
            >
              New Dev Maroc
            </a>
          </p>
          <nav
            aria-label={translate("footer.bottom.nav_label", "Footer navigation")}
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-white/55"
          >
            <Link
              href="/about"
              className="transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
            >
              {translate("footer.links.about", "About")}
            </Link>
            <Link
              href="/contact"
              className="transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
            >
              {translate("footer.links.contact", "Contact")}
            </Link>
            <Link
              href="/become-tasker"
              className="transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
            >
              {translate("footer.links.become_pro", "For professionals")}
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="text-[13px] font-semibold text-white/80">{title}</h3>
      <ul className="mt-4 space-y-3">{children}</ul>
    </div>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="text-sm text-white/65 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
      >
        {children}
      </Link>
    </li>
  );
}