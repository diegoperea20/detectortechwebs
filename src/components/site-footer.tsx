import { getDictionary, type Locale } from "@/lib/i18n";
import { GitHubIcon, RadarIcon } from "./icons";

const GITHUB_URL = "https://github.com/diegoperea20";
const AUTHOR_NAME = "Diego Ivan Perea Montealegre";
const GITHUB_REPO = "https://github.com/diegoperea20/detectortechwebs";
  
export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);

  return (
    <footer className="border-t border-border bg-muted/35">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-8 text-sm text-muted-foreground sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <RadarIcon className="h-4 w-4 text-accent" />
            <span className="font-display font-semibold tracking-[-0.03em] text-foreground">
              detectortechwebs
            </span>
            <span className="text-muted-foreground">{t.footer.tagline}</span>
          </div>

          <a
            href={GITHUB_REPO}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.footer.githubLabel}
            className="inline-flex items-center gap-2 border-b border-border px-1 py-1 text-xs font-semibold text-foreground transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <GitHubIcon className="h-4 w-4" />
            GitHub
          </a>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 border-t border-border/60 pt-4 sm:flex-row sm:items-center">
          <p className="text-xs">
            {t.footer.createdBy}{" "}
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline-offset-4 transition hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {AUTHOR_NAME}
            </a>
          </p>
          <p className="text-xs">{t.footer.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
