"use client";

import { useTransition } from "react";
import { setLocale } from "@/app/locale-action";
import { useI18n } from "./locale-provider";
import type { Locale } from "@/lib/i18n";

export function LocaleToggle() {
  const { locale } = useI18n();
  const [pending, startTransition] = useTransition();

  function changeLocale(next: Locale) {
    if (next !== locale) {
      startTransition(async () => {
        await setLocale(next);
      });
    }
  }

  return (
    <div
      role="group"
      aria-label={locale === "es" ? "Idioma" : "Language"}
      className="inline-flex items-center rounded-full border border-border bg-card p-1"
    >
      {(["es", "en"] as const).map((language) => (
        <button
          key={language}
          type="button"
          lang={language}
          aria-label={language === "es" ? "Español" : "English"}
          aria-pressed={locale === language}
          disabled={pending}
          onClick={() => changeLocale(language)}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${locale === language ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
        >
          {language.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
