"use client";

import { useMemo, useState, type ReactNode } from "react";
import { CATEGORIES } from "@/lib/detector/types";
import type { AnalyzeResult } from "@/lib/types";
import {
  ArrowUpRightIcon,
  CheckIcon,
  ClockIcon,
  CopyIcon,
  GlobeIcon,
  InfoIcon,
  LayersIcon,
} from "./icons";
import { useI18n } from "./locale-provider";
import { TechnologyCard } from "./technology-card";

function getStatusStyle(
  status: number,
  redirectLabel: string,
  errorLabel: string,
): {
  label: string;
  className: string;
} {
  if (status >= 200 && status < 300) {
    return {
      label: `${status} OK`,
      className: "border-success/30 bg-success/10 text-success",
    };
  }
  if (status >= 300 && status < 400) {
    return {
      label: `${status} ${redirectLabel}`,
      className: "border-warning/30 bg-warning/10 text-warning",
    };
  }
  return {
    label: `${status} ${errorLabel}`,
    className: "border-danger/30 bg-danger/10 text-danger",
  };
}

function fallbackCopy(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "0";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

function SummaryStat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 px-3 py-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-background text-muted-foreground">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <p className="truncate text-sm font-semibold text-foreground">
          {value}
        </p>
      </div>
    </div>
  );
}

export function AnalysisResults({ result }: { result: AnalyzeResult }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const groups = useMemo(
    () =>
      CATEGORIES.map((category) => ({
        category,
        items: result.technologies.filter(
          (technology) => technology.category === category,
        ),
      })).filter((group) => group.items.length > 0),
    [result],
  );

  const statusStyle = getStatusStyle(
    result.status,
    t.results.statusRedirect,
    t.results.statusError,
  );
  const categoryCount = groups.length;

  async function handleCopy() {
    const json = JSON.stringify(result, null, 2);
    let success = false;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(json);
        success = true;
      }
    } catch {
      success = false;
    }

    if (!success) {
      success = fallbackCopy(json);
    }

    if (success) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {t.results.finalUrl}
            </p>
            <a
              href={result.finalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 flex items-center gap-1.5 text-base font-semibold text-foreground hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-lg"
            >
              <GlobeIcon className="h-4 w-4 shrink-0 text-accent" />
              <span className="truncate">{result.finalUrl}</span>
              <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
            </a>
            {result.url !== result.finalUrl ? (
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {t.results.requestedUrl}: {result.url}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle.className}`}
            >
              {statusStyle.label}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
              <ClockIcon className="h-3.5 w-3.5" />
              {result.responseTimeMs} ms
            </span>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-foreground transition hover:border-accent/50 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {copied ? (
                <>
                  <CheckIcon className="h-3.5 w-3.5 text-success" />
                  {t.results.copied}
                </>
              ) : (
                <>
                  <CopyIcon className="h-3.5 w-3.5" />
                  {t.results.copyJson}
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <SummaryStat
            icon={<LayersIcon className="h-4 w-4" />}
            label={t.results.technologiesLabel}
            value={String(result.technologies.length)}
          />
          <SummaryStat
            icon={<GlobeIcon className="h-4 w-4" />}
            label={t.results.categoriesLabel}
            value={String(categoryCount)}
          />
          <SummaryStat
            icon={<GlobeIcon className="h-4 w-4" />}
            label={t.results.httpStatusLabel}
            value={String(result.status)}
          />
        </div>
      </section>

      {groups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <InfoIcon className="h-5 w-5" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-foreground">
            {t.results.emptyTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            {t.results.emptyBody}
          </p>
        </div>
      ) : (
        groups.map((group) => {
          const categoryLabel = t.categoryLabels[group.category];

          return (
            <section key={group.category} aria-label={categoryLabel}>
              <div className="mb-3 flex items-center gap-2">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {categoryLabel}
                </h2>
                <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                  {group.items.length}
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((technology) => (
                  <TechnologyCard
                    key={technology.name}
                    technology={technology}
                  />
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
