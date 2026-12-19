"use client";

import { useI18n } from "./locale-provider";
import { MoonIcon, SunIcon } from "./icons";

const STORAGE_KEY = "detectortechwebs-theme";

function getStoredTheme(): "light" | "dark" | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

export function ThemeToggle() {
  const { t } = useI18n();

  function handleToggle() {
    const root = document.documentElement;
    const stored = getStoredTheme();
    const systemDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;

    // El tema efectivo puede venir del valor guardado o del sistema.
    const isDark =
      stored === "dark" ||
      (stored !== "light" &&
        (root.classList.contains("dark") ||
          (!root.classList.contains("light") && systemDark)));

    const nextTheme = isDark ? "light" : "dark";

    root.classList.toggle("dark", nextTheme === "dark");
    root.classList.toggle("light", nextTheme === "light");

    try {
      window.localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // Si localStorage no está disponible, el cambio sigue aplicándose
      // durante la sesión actual.
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={t.themeToggle.label}
      title={t.themeToggle.title}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-accent/50 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <SunIcon className="theme-icon-sun h-4 w-4" />
      <MoonIcon className="theme-icon-moon h-4 w-4" />
    </button>
  );
}
