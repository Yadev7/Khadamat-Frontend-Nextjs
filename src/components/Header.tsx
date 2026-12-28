"use client";

import Link from "next/link";
import {
  Menu,
  X,
  LogOut,
  User,
  ChevronDown,
  Globe,
  Search,
  ArrowRight,
} from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/context/AuthContext";
import { usePathname, useRouter } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import { ButtonLink, buttonClasses } from "./ui/Button";

const navItems = [
  { href: "/", key: "home", label: "Home" },
  { href: "/#services", key: "services", label: "Services" },
  { href: "/how-it-works", key: "how_it_works", label: "How it works" },
  { href: "/become-tasker", key: "become_pro", label: "Become a Professional" },
];

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "Français" },
  { value: "ar", label: "العربية" },
];

const Header = () => {
  const { t, i18n } = useTranslation();
  const [mounted, setMounted] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("");
  const profileDropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeLang = mounted
    ? i18n.language?.substring(0, 2) || "en"
    : "en";

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.dir = activeLang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = activeLang;
  }, [mounted, activeLang]);

  const tr = (key: string, fallback: string) =>
    mounted ? t(key, fallback) : fallback;

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsProfileOpen(false);
    setActiveHash(window.location.hash);

    const handleHashChange = () => {
      setActiveHash(window.location.hash);
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [pathname]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      setIsMobileMenuOpen(false);
      setIsProfileOpen(false);
      router.push("/");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const handleLanguageChange = (newLang: string) => {
    i18n.changeLanguage(newLang);
    localStorage.setItem("i18nextLng", newLang);
    document.cookie = `i18nextLng=${newLang}; path=/; max-age=31536000; SameSite=Lax`;
    document.cookie = `NEXT_LOCALE=${newLang}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.dir = newLang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = newLang;
  };

  const handleNavClick = (href: string) => {
    const hashIndex = href.indexOf("#");
    setActiveHash(hashIndex !== -1 ? href.slice(hashIndex) : "");
    setIsMobileMenuOpen(false);
  };

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/" && activeHash !== "#services";
    }
    if (href === "/#services") {
      return pathname === "/" && activeHash === "#services";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const photoPath = user?.photo?.path;
  const apiBase = (
    process.env.NEXT_PUBLIC_API_ENDPOINT || "http://localhost:3001"
  ).replace(/\/api\/?$/, "");
  const avatarUrl =
    typeof user?.picture === "string" && user.picture
      ? user.picture
      : photoPath
        ? `${apiBase}/api/v1/files/${photoPath}`
        : "";

  const displayName =
    user?.firstName || user?.lastName
      ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
      : user?.email?.split("@")[0];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-line/70 bg-canvas/90 backdrop-blur-xl dark:border-white/10 dark:bg-[#14111b]/90">
      <div className="mx-auto flex h-[74px] max-w-[78rem] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          onClick={() => handleNavClick("/")}
          className="group flex shrink-0 items-baseline gap-2 rounded-lg"
          aria-label={`${tr("header.title", "khadamat")} — ${tr(
            "header.home",
            "Home",
          )}`}
        >
          <span className="whitespace-nowrap font-display text-[27px] font-semibold lowercase leading-none tracking-[-0.03em] text-ink transition-colors group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
            {tr("header.brand", "khadamat")}
            <span className="text-clay">.</span>
          </span>
          <span className="hidden whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.2em] text-muted sm:block dark:text-slate-400">
            {tr("header.local_services", "Services locaux")}
          </span>
        </Link>

        <nav
          className="hidden items-center gap-0.5 lg:flex"
          aria-label={tr("header.main_navigation", "Main navigation")}
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => handleNavClick(item.href)}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`relative shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                isActive(item.href)
                  ? "text-ink dark:text-white"
                  : "text-muted hover:text-ink dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              {tr(`header.${item.key}`, item.label)}
              {isActive(item.href) && (
                <span className="absolute inset-x-3 -bottom-[9px] h-px bg-brand-600 dark:bg-brand-300" />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          <div className="hidden lg:block">
            <ThemeToggle />
          </div>

          <div className="relative hidden shrink-0 items-center gap-1.5 rounded-lg px-2 text-muted lg:flex dark:text-slate-400">
            <Globe className="size-3.5 shrink-0" aria-hidden />
            <select
              value={activeLang}
              onChange={(event) => handleLanguageChange(event.target.value)}
              aria-label={tr("header.language", "Language")}
              className="cursor-pointer appearance-none bg-transparent py-2 pe-4 text-xs font-semibold text-ink outline-none dark:text-white"
            >
              {languages.map((language) => (
                <option
                  key={language.value}
                  value={language.value}
                  className="bg-white text-ink dark:bg-slate-900 dark:text-white"
                >
                  {language.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute end-1 size-3.5"
              aria-hidden
            />
          </div>

          <span
            className="mx-1 hidden h-5 w-px bg-line lg:block dark:bg-white/10"
            aria-hidden
          />

          {user ? (
            <div className="relative shrink-0" ref={profileDropdownRef}>
              <button
                type="button"
                onClick={() => setIsProfileOpen((open) => !open)}
                className="flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-white p-1 pe-2.5 transition-colors hover:border-brand-200 dark:border-white/15 dark:bg-white/5 dark:hover:border-brand-500/50"
                aria-haspopup="menu"
                aria-expanded={isProfileOpen}
                aria-label={tr("header.account_menu", "Account menu")}
              >
                <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    <User className="size-4" aria-hidden />
                  )}
                </span>
                <span className="hidden max-w-28 truncate text-xs font-bold text-ink xl:block dark:text-white">
                  {displayName}
                </span>
                <ChevronDown
                  className={`size-3.5 shrink-0 text-slate-400 transition-transform ${
                    isProfileOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden
                />
              </button>

              {isProfileOpen && (
                <div
                  role="menu"
                  className="absolute end-0 mt-3 w-64 rounded-2xl border border-line bg-white p-2 shadow-2xl dark:border-white/10 dark:bg-slate-950"
                >
                  <div className="border-b border-line px-3 pb-3 pt-2 dark:border-white/10">
                    <p className="truncate text-sm font-semibold text-ink dark:text-white">
                      {displayName}
                    </p>
                    <p className="truncate text-xs text-muted dark:text-slate-400">
                      {user.email}
                    </p>
                  </div>
                  <div className="pt-2">
                    <DropdownItem
                      href="/dashboard"
                      icon={<Search size={17} />}
                      label={tr("header.dashboard", "Dashboard")}
                      onClick={() => setIsProfileOpen(false)}
                    />
                    <DropdownItem
                      href="/dashboard/profile"
                      icon={<User size={17} />}
                      label={tr("header.profile", "My Profile")}
                      onClick={() => setIsProfileOpen(false)}
                    />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-start text-sm font-medium text-danger transition-colors hover:bg-red-50 dark:hover:bg-red-500/10"
                    >
                      <LogOut size={17} aria-hidden />
                      {tr("header.logout", "Log out")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden shrink-0 items-center gap-1 sm:flex">
              <ButtonLink
                href="/sign-in"
                variant="ghost"
                size="sm"
                className="shrink-0 whitespace-nowrap"
              >
                {tr("header.sign_in", "Sign in")}
              </ButtonLink>
              <ButtonLink
                href="/search"
                size="sm"
                className="min-h-10 shrink-0 whitespace-nowrap px-4"
                rightIcon={<ArrowRight className="size-3.5 rtl:rotate-180" />}
              >
                {tr("header.get_started", "Get started")}
              </ButtonLink>
            </div>
          )}

          <div className="lg:hidden">
            <ThemeToggle />
          </div>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-white text-ink transition-colors hover:border-brand-200 lg:hidden dark:border-white/15 dark:bg-white/5 dark:text-white"
            aria-label={
              isMobileMenuOpen
                ? tr("header.close_menu", "Close menu")
                : tr("header.open_menu", "Open menu")
            }
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <>
          <button
            type="button"
            aria-label={tr("header.close_menu", "Close menu")}
            className="fixed inset-0 top-[75px] z-40 bg-ink/35 backdrop-blur-sm lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div
            id="mobile-navigation"
            className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-75px)] overflow-y-auto border-t border-line bg-canvas p-4 shadow-paper lg:hidden dark:border-white/10 dark:bg-[#14111b]"
          >
            <nav
              className="mx-auto flex max-w-7xl flex-col gap-1"
              aria-label={tr("header.mobile_navigation", "Mobile navigation")}
            >
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => handleNavClick(item.href)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`flex min-h-12 items-center whitespace-nowrap rounded-lg px-3 text-base font-medium transition-colors ${
                    isActive(item.href)
                      ? "bg-paper-deep text-ink dark:bg-white/10 dark:text-white"
                      : "text-muted hover:bg-paper hover:text-ink dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                  }`}
                >
                  {tr(`header.${item.key}`, item.label)}
                </Link>
              ))}

              <Link
                href="/contact"
                onClick={() => handleNavClick("/contact")}
                className="flex min-h-12 items-center whitespace-nowrap rounded-lg px-3 text-base font-medium text-muted transition-colors hover:bg-paper hover:text-ink dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
              >
                {tr("header.contact_us", "Contact")}
              </Link>

              <div className="my-3 h-px bg-line dark:bg-white/10" />

              <div className="flex items-center justify-between rounded-lg bg-paper px-3 py-2.5 dark:bg-white/5">
                <span className="flex items-center gap-2 text-sm font-semibold text-ink dark:text-slate-200">
                  <Globe className="size-4" aria-hidden />
                  {tr("header.language", "Language")}
                </span>
                <select
                  value={activeLang}
                  onChange={(event) => handleLanguageChange(event.target.value)}
                  aria-label={tr("header.language", "Language")}
                  className="cursor-pointer rounded-lg border border-line bg-white px-2 py-1.5 text-sm font-semibold text-ink outline-none dark:border-white/15 dark:bg-slate-900 dark:text-white"
                >
                  {languages.map((language) => (
                    <option key={language.value} value={language.value}>
                      {language.label}
                    </option>
                  ))}
                </select>
              </div>

              {user ? (
                <div className="mt-2 flex flex-col gap-1">
                  <Link
                    href="/dashboard"
                    onClick={() => handleNavClick("/dashboard")}
                    className="flex min-h-12 items-center whitespace-nowrap rounded-lg px-3 text-base font-medium text-muted hover:bg-paper hover:text-ink dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                  >
                    {tr("header.dashboard", "Dashboard")}
                  </Link>
                  <Link
                    href="/dashboard/profile"
                    onClick={() => handleNavClick("/dashboard/profile")}
                    className="flex min-h-12 items-center whitespace-nowrap rounded-lg px-3 text-base font-medium text-muted hover:bg-paper hover:text-ink dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                  >
                    {tr("header.profile", "Profile")}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex min-h-12 items-center whitespace-nowrap rounded-lg px-3 text-start text-base font-medium text-danger hover:bg-red-50 dark:hover:bg-red-500/10"
                  >
                    {tr("header.logout", "Log out")}
                  </button>
                </div>
              ) : (
                <div className="mt-2 flex flex-col gap-2">
                  <Link
                    href="/sign-in"
                    onClick={() => handleNavClick("/sign-in")}
                    className={buttonClasses({
                      variant: "outline",
                      className: "w-full whitespace-nowrap",
                    })}
                  >
                    {tr("header.sign_in", "Sign in")}
                  </Link>
                  <Link
                    href="/search"
                    onClick={() => handleNavClick("/search")}
                    className={buttonClasses({
                      className: "w-full whitespace-nowrap",
                    })}
                  >
                    {tr("header.get_started", "Get started")}
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </>
      )}
    </header>
  );
};

function DropdownItem({
  href,
  icon,
  label,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      className="flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-brand-50 hover:text-brand-700 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}

export default Header;