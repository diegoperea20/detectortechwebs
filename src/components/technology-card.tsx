"use client";

import type { DetectedTechnology } from "@/lib/detector/types";
import { ArrowUpRightIcon } from "./icons";
import { useI18n } from "./locale-provider";

function getInitials(name: string): string {
  const words = name
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  if (words.length >= 2) {
    const first = words[0]?.charAt(0) ?? "";
    const second = words[1]?.charAt(0) ?? "";
    return `${first}${second}`.toUpperCase();
  }

  return name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "?";
}

function getConfidenceStyle(
  confidence: number,
  labels: { high: string; medium: string; low: string },
): {
  label: string;
  badgeClassName: string;
  barClassName: string;
} {
  if (confidence >= 80) {
    return {
      label: labels.high,
      badgeClassName: "border-success/30 bg-success/10 text-success",
      barClassName: "bg-success",
    };
  }
  if (confidence >= 50) {
    return {
      label: labels.medium,
      badgeClassName: "border-warning/30 bg-warning/10 text-warning",
      barClassName: "bg-warning",
    };
  }
  return {
    label: labels.low,
    badgeClassName: "border-danger/30 bg-danger/10 text-danger",
    barClassName: "bg-danger",
  };
}

export function TechnologyCard({
  technology,
}: {
  technology: DetectedTechnology;
}) {
  const { t } = useI18n();
  const confidence = Math.max(0, Math.min(100, technology.confidence));
  const confidenceStyle = getConfidenceStyle(confidence, t.technology);

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 font-mono text-[11px] font-bold text-accent"
          >
            {getInitials(technology.name)}
          </span>
          <div className="min-w-0">
            <h3
              className="truncate text-sm font-semibold text-card-foreground"
              title={technology.name}
            >
              {technology.name}
            </h3>
            {technology.version ? (
              <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                v{technology.version}
              </p>
            ) : null}
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${confidenceStyle.badgeClassName}`}
          title={`${t.technology.confidence} ${confidence}%`}
        >
          {confidenceStyle.label} · {confidence}%
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-[width] ${confidenceStyle.barClassName}`}
          style={{ width: `${confidence}%` }}
        />
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="truncate text-muted-foreground">
          {t.categoryLabels[technology.category]}
        </span>
        {technology.website ? (
          <a
            href={technology.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {t.technology.website}
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </a>
        ) : null}
      </div>
    </article>
  );
}
