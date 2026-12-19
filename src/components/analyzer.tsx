"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Messages } from "@/lib/i18n";
import type { AnalyzeResult } from "@/lib/types";
import { AnalysisResults } from "./analysis-results";
import { AlertIcon, SearchIcon } from "./icons";
import { useI18n } from "./locale-provider";

type Status = "idle" | "loading" | "success" | "error";

interface UiError {
  code: string;
  message: string;
  status?: number;
}

const EXAMPLES = ["vercel.com", "github.com", "wordpress.org"] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isAnalyzeResult(value: unknown): value is AnalyzeResult {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.url === "string" &&
    typeof value.finalUrl === "string" &&
    typeof value.status === "number" &&
    typeof value.responseTimeMs === "number" &&
    Array.isArray(value.technologies)
  );
}

function parseApiError(payload: unknown, fallbackMessage: string): UiError {
  if (isRecord(payload) && isRecord(payload.error)) {
    const code =
      typeof payload.error.code === "string" ? payload.error.code : "UNKNOWN";
    const message =
      typeof payload.error.message === "string"
        ? payload.error.message
        : fallbackMessage;
    const status =
      typeof payload.error.status === "number"
        ? payload.error.status
        : undefined;

    return status !== undefined
      ? { code, message, status }
      : { code, message };
  }

  return { code: "UNKNOWN", message: fallbackMessage };
}

function getErrorTitle(code: string, t: Messages): string {
  return t.analyzer.errorTitles[code] ?? t.analyzer.unknownTitle;
}

function getErrorMessage(error: UiError, t: Messages): string {
  return t.analyzer.errorMessages[error.code] ?? error.message;
}

function getErrorHint(code: string, t: Messages): string | null {
  return t.analyzer.errorHints[code] ?? null;
}

function ResultsSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="h-3 w-32 animate-pulse rounded bg-muted" />
        <div className="mt-3 h-6 w-2/3 animate-pulse rounded bg-muted" />
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-xl bg-muted"
            />
          ))}
        </div>
      </div>

      {[0, 1].map((group) => (
        <div key={group}>
          <div className="mb-3 h-4 w-44 animate-pulse rounded bg-muted" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((card) => (
              <div
                key={card}
                className="h-28 animate-pulse rounded-xl border border-border bg-card"
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ErrorCard({ error }: { error: UiError }) {
  const { t } = useI18n();
  const title = getErrorTitle(error.code, t);
  const message = getErrorMessage(error, t);
  const hint = getErrorHint(error.code, t);

  return (
    <div
      role="alert"
      className="flex items-start gap-4 rounded-2xl border border-danger/30 bg-danger/5 p-5 sm:p-6"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertIcon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          {message}
        </p>
        {error.status !== undefined ? (
          <p className="mt-2 inline-flex rounded-full border border-danger/30 bg-danger/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-danger">
            HTTP {error.status}
          </p>
        ) : null}
        {hint ? (
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            {hint}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function Analyzer() {
  const { t } = useI18n();
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [error, setError] = useState<UiError | null>(null);

  // Evita que una respuesta antigua pise a una petición más reciente.
  const requestIdRef = useRef(0);

  async function analyze(target: string): Promise<void> {
    const value = target.trim();

    if (!value) {
      setResult(null);
      setError({
        code: "INVALID_URL",
        message: t.analyzer.emptyUrl,
      });
      setStatus("error");
      return;
    }

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    setStatus("loading");
    setError(null);
    setResult(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 20_000);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: value }),
        signal: controller.signal,
      });

      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (requestId !== requestIdRef.current) {
        return;
      }

      if (!response.ok) {
        setError(parseApiError(payload, t.analyzer.fallbackError));
        setStatus("error");
        return;
      }

      if (!isAnalyzeResult(payload)) {
        setError({
          code: "UNKNOWN",
          message: t.analyzer.invalidResponse,
        });
        setStatus("error");
        return;
      }

      setResult(payload);
      setStatus("success");
    } catch (caught) {
      if (requestId !== requestIdRef.current) {
        return;
      }

      if (caught instanceof DOMException && caught.name === "AbortError") {
        setError({
          code: "TIMEOUT",
          message: t.analyzer.requestTimeout,
        });
      } else {
        setError({
          code: "NETWORK",
          message: t.analyzer.networkError,
        });
      }
      setStatus("error");
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    void analyze(url);
  }

  function handleExample(example: string): void {
    setUrl(example);
    void analyze(example);
  }

  const loading = status === "loading";

  return (
    <div>
      <form onSubmit={handleSubmit} className="analyzer-form">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <label htmlFor="site-url" className="sr-only">
              {t.analyzer.label}
            </label>
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input
              id="site-url"
              name="url"
              type="text"
              inputMode="url"
              autoComplete="url"
              spellCheck={false}
              placeholder={t.analyzer.placeholder}
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              aria-label={t.analyzer.label}
              className="h-14 w-full border border-transparent bg-transparent pl-12 pr-4 text-base text-foreground placeholder:text-muted-foreground focus:border-accent focus:bg-background focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-14 items-center justify-center gap-2 bg-accent px-6 text-sm font-semibold text-accent-foreground transition hover:bg-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                />
                {t.analyzer.loading}
              </>
            ) : (
              <>
                <SearchIcon className="h-4 w-4" />
                {t.analyzer.submit}
              </>
            )}
          </button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground">{t.analyzer.tryLabel}</span>
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => handleExample(example)}
            disabled={loading}
            className="border-b border-border px-1 py-1 text-xs font-medium text-foreground transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            {example}
          </button>
        ))}
      </div>

      <div className="mt-8" aria-live="polite" aria-busy={loading}>
        {loading ? <ResultsSkeleton /> : null}
        {status === "error" && error ? <ErrorCard error={error} /> : null}
        {status === "success" && result ? (
          <AnalysisResults result={result} />
        ) : null}
      </div>
    </div>
  );
}
