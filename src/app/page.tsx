import { Analyzer } from "@/components/analyzer";
import {
  CodeIcon,
  LayersIcon,
  RadarIcon,
  ShieldIcon,
  ZapIcon,
} from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { RULES } from "@/lib/detector/rules";
import { getDictionary } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/locale-server";

const FEATURE_ICONS = [LayersIcon, ShieldIcon, ZapIcon] as const;

export default async function Home() {
  const locale = await getRequestLocale();
  const t = getDictionary(locale);
  const badge = t.hero.badgeTemplate.replace("{count}", String(RULES.length));

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader locale={locale} />

      <main className="flex-1">
        <section className="hero-field relative overflow-hidden">
          <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto w-full max-w-6xl px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-20">
            <div className="grid items-end gap-10 lg:grid-cols-[1.15fr_.85fr] lg:gap-16">
              <div className="max-w-3xl">
                <p className="section-kicker">
                  <span className="signal-dot" /> {badge}
                </p>
                <h1 className="mt-6 max-w-3xl font-display text-5xl font-semibold leading-[.94] tracking-[-0.065em] text-foreground sm:text-6xl lg:text-7xl">
                  {t.hero.titleLead} <em>{t.hero.titleHighlight}</em>
                  {t.hero.titleTail ? ` ${t.hero.titleTail}` : null}
                </h1>
                <p className="mt-6 max-w-xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
                  {t.hero.paragraph}
                </p>
              </div>

              <aside className="scan-preview" aria-label={t.hero.scope.sample}>
                <div className="scan-preview__topline">
                  <span>{t.hero.scope.sample}</span>
                  <span className="font-mono text-[10px]">HTTPS / 200</span>
                </div>
                <div className="scan-orbit" aria-hidden="true">
                  <div className="scan-orbit__ring scan-orbit__ring--outer" />
                  <div className="scan-orbit__ring scan-orbit__ring--inner" />
                  <div className="scan-orbit__line" />
                  <span className="scan-orbit__point scan-orbit__point--one" />
                  <span className="scan-orbit__point scan-orbit__point--two" />
                  <RadarIcon className="scan-orbit__icon" />
                </div>
                <div className="scan-preview__readout">
                  <span>{t.hero.scope.host}</span>
                  <span>{t.hero.scope.detected}: 06</span>
                </div>
              </aside>
            </div>

            <div className="analyzer-stage mt-10 lg:mt-14">
              <div className="analyzer-stage__caption">
                <span>{t.analyzer.targetLabel}</span>
                <span>{t.analyzer.passiveLabel}</span>
              </div>
              <Analyzer />
            </div>

            <ul className="hero-notes mt-6">
              {t.hero.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
              <div>
                <p className="section-kicker">{locale === "es" ? "/ señales públicas" : "/ public signals"}</p>
                <h2 className="mt-4 font-display text-3xl font-semibold leading-none tracking-[-0.045em] text-foreground sm:text-4xl">
                {t.features.heading}
                </h2>
              </div>
              <p className="max-w-2xl text-base leading-7 text-muted-foreground">
                {t.features.paragraph}
              </p>
            </div>

            <div className="signal-board mt-10">
              {t.features.signals.map((signal) => (
                <span key={signal}>{signal}</span>
              ))}
            </div>

            <div className="feature-rail mt-12">
              {t.features.items.map((item, index) => (
                <article key={item.title} className="feature-rail__item">
                  {(() => {
                    const Icon = FEATURE_ICONS[index];
                    return <Icon className="h-5 w-5 text-accent" />;
                  })()}
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="method-section">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="flex items-center gap-3">
              <CodeIcon className="h-5 w-5 text-accent" />
              <h2 className="font-display text-3xl font-semibold leading-none tracking-[-0.045em] text-foreground sm:text-4xl">
                {t.howItWorks.heading}
              </h2>
            </div>

            <ol className="method-list mt-10">
              {t.howItWorks.steps.map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <SiteFooter locale={locale} />
    </div>
  );
}
