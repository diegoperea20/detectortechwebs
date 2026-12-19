import Link from "next/link";
import { getDictionary, type Locale } from "@/lib/i18n";
import { RadarIcon } from "./icons";
import { ThemeToggle } from "./theme-toggle";
import { LocaleToggle } from "./locale-toggle";

export function SiteHeader({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);

  return (
    <header className="relative z-50 border-b border-border">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          aria-label={t.header.homeLabel}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-foreground bg-foreground text-background transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
            <RadarIcon className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-semibold tracking-[-0.045em]">
            detectortechwebs
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-muted-foreground sm:inline">
            {t.header.tagline}
          </span>
          <LocaleToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
