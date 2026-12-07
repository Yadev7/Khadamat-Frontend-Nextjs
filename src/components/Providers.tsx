"use client";

import { ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/context/AuthContext";
import { ReduxProvider } from "@/store/redux-provider";
import AuthGuard from "@/components/AuthGuard";
import Header from "@/components/Header";
import { isSupportedLanguage } from "@/i18n/index";

function detectPreferredLanguage(): string | undefined {
  const readCookie = (name: string) =>
    document.cookie
      .split("; ")
      .map((entry) => entry.split("="))
      .find(([key]) => key === name)?.[1];

  const candidates = [
    window.localStorage.getItem("i18nextLng"),
    readCookie("i18nextLng"),
    readCookie("NEXT_LOCALE"),
    navigator.language,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    const normalized = candidate.substring(0, 2).toLowerCase();
    if (isSupportedLanguage(normalized)) return normalized;
  }

  return undefined;
}

export default function Providers({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const preferred = detectPreferredLanguage();
    if (preferred && preferred !== i18n.language) {
      i18n.changeLanguage(preferred);
    }
  }, [i18n]);

  const currentLang = mounted ? i18n.language?.substring(0, 2) || "ar" : "ar";
  const currentDir = currentLang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentDir;
  }, [currentLang, currentDir, mounted]);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <AuthProvider>
        <AuthGuard>
          <ReduxProvider>
            <Header />
            <div dir={currentDir}>{children}</div>
          </ReduxProvider>
        </AuthGuard>
      </AuthProvider>
    </ThemeProvider>
  );
}
