'use client';

import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const icons = {
    light: <Sun size={18} />,
    dark: <Moon size={18} />,
    system: <Monitor size={18} />,
  };

  const themes = ["light", "dark", "system"] as const;

  const cycleTheme = () => {
    const currentIndex = themes.indexOf(theme as (typeof themes)[number]);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label="Toggle theme"
      title={`Theme: ${mounted ? theme : "system"}`}
      className="grid size-10 place-items-center rounded-xl border border-line bg-white text-slate-500 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-600 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:border-brand-500/40 dark:hover:bg-white/10 dark:hover:text-brand-200"
    >
      {mounted ? icons[theme as keyof typeof icons] : <Monitor size={18} />}
    </button>
  );
};

export default ThemeToggle;
