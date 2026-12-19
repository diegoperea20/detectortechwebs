import { readBodyWithLimit } from "@/lib/http/read-body";
import { safeFetch } from "@/lib/security/safe-fetch";
import type { LookupFn } from "@/lib/security/ssrf";

export const ASSET_TIMEOUT_MS = 2_500;
export const MAX_CSS_ASSETS = 5;
export const MAX_JS_ASSETS = 5;
export const MAX_ASSET_BYTES = 350_000;
export const MAX_CSS_CHARS = 700_000;
export const MAX_JS_CHARS = 1_200_000;

export type AssetKind = "css" | "js";

export interface AssetCollection {
  css: string;
  js: string;
  fetchedCss: number;
  fetchedJs: number;
}

export interface CollectAssetsOptions {
  stylesheets: string[];
  sourceScripts: string[];
  baseUrl: string;
  lookupFn?: LookupFn;
  /** Timeout por activo; el análisis sigue aunque un activo falle. */
  timeoutMs?: number;
}

/**
 * Hosts de etiquetas de terceros que suelen servirse ya identificados por su
 * URL. Descargarlos aporta poco y consume presupuesto de red/tiempo.
 */
const SKIPPED_JS_HOSTS = [
  "googletagmanager.com",
  "google-analytics.com",
  "googlesyndication.com",
  "googleadservices.com",
  "doubleclick.net",
  "connect.facebook.net",
  "static.hotjar.com",
  "clarity.ms",
  "cdn.segment.com",
  "cdn.mxpnl.com",
  "snap.licdn.com",
  "analytics.tiktok.com",
  "static.ads-twitter.com",
];

function isSkippedJsHost(url: URL): boolean {
  const host = url.hostname.toLowerCase();
  return SKIPPED_JS_HOSTS.some(
    (blocked) => host === blocked || host.endsWith(`.${blocked}`),
  );
}

/**
 * Ordena y limita los activos a descargar: primero los del mismo origen
 * (donde viven los bundles de la app y sus hojas de estilo) y después los
 * externos. Así una página con muchos scripts de terceros no deja sin
 * presupuesto a su propio CSS o JavaScript.
 */
export function selectAssetUrls(
  urls: string[],
  baseUrl: string,
  kind: AssetKind,
  limit: number,
): string[] {
  let baseOrigin: string | null = null;
  try {
    baseOrigin = new URL(baseUrl).origin;
  } catch {
    baseOrigin = null;
  }

  const seen = new Set<string>();
  const candidates: Array<{
    url: string;
    index: number;
    priority: number;
  }> = [];

  urls.forEach((rawUrl, index) => {
    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return;
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return;
    }
    if (seen.has(parsed.href)) {
      return;
    }
    if (kind === "js" && isSkippedJsHost(parsed)) {
      return;
    }

    seen.add(parsed.href);
    const isSameOrigin = baseOrigin !== null && parsed.origin === baseOrigin;
    candidates.push({
      url: parsed.href,
      index,
      priority: isSameOrigin ? 0 : 1,
    });
  });

  candidates.sort(
    (a, b) => a.priority - b.priority || a.index - b.index,
  );

  return candidates.slice(0, limit).map((candidate) => candidate.url);
}

/** Descarta páginas HTML de error/desafío y tipos que no sean del activo. */
export function isAcceptableAssetContentType(
  contentType: string | null,
  kind: AssetKind,
): boolean {
  if (!contentType) {
    return true;
  }

  const normalized = contentType.toLowerCase();
  if (normalized.includes("text/html") || normalized.includes("xhtml")) {
    return false;
  }

  if (kind === "css") {
    return (
      normalized.includes("text/css") ||
      normalized.includes("application/css") ||
      normalized.includes("text/plain")
    );
  }

  return (
    normalized.includes("javascript") ||
    normalized.includes("ecmascript") ||
    normalized.includes("text/plain") ||
    normalized.includes("application/json")
  );
}

function cancelBody(response: Response): void {
  void response.body?.cancel().catch(() => undefined);
}

async function fetchAssetText(
  url: string,
  kind: AssetKind,
  lookupFn: LookupFn | undefined,
  timeoutMs: number,
): Promise<string | null> {
  try {
    const { response } = await safeFetch(url, {
      timeoutMs,
      lookupFn,
      accept:
        kind === "css"
          ? "text/css,*/*;q=0.1"
          : "application/javascript,text/javascript,*/*;q=0.1",
    });

    if (response.status < 200 || response.status >= 300) {
      cancelBody(response);
      return null;
    }

    if (
      !isAcceptableAssetContentType(
        response.headers.get("content-type"),
        kind,
      )
    ) {
      cancelBody(response);
      return null;
    }

    const text = await readBodyWithLimit(response, MAX_ASSET_BYTES);
    return text.trim() ? text : null;
  } catch {
    // Un activo caído, bloqueado, con timeout o con IP privada nunca debe
    // tumbar el análisis principal: simplemente se omite su contenido.
    return null;
  }
}

function combineAssetTexts(
  results: Array<{ text: string | null }>,
  maxChars: number,
): { text: string; fetched: number } {
  const parts: string[] = [];
  let total = 0;
  let fetched = 0;

  for (const result of results) {
    if (!result.text) {
      continue;
    }
    if (total >= maxChars) {
      break;
    }

    const remaining = maxChars - total;
    const slice = result.text.slice(0, remaining);
    parts.push(slice);
    total += slice.length;
    fetched += 1;
  }

  return { text: parts.join("\n"), fetched };
}

/**
 * Descarga de forma acotada y segura las hojas de estilo y scripts enlazados
 * para analizar su contenido (banners de versión, variables CSS, utilidades,
 * firmas de librerías...). Todas las peticiones pasan por `safeFetch`, por lo
 * que cada URL y cada redirección se validan contra SSRF.
 */
export async function collectAssets(
  options: CollectAssetsOptions,
): Promise<AssetCollection> {
  const cssUrls = selectAssetUrls(
    options.stylesheets,
    options.baseUrl,
    "css",
    MAX_CSS_ASSETS,
  );
  const jsUrls = selectAssetUrls(
    options.sourceScripts,
    options.baseUrl,
    "js",
    MAX_JS_ASSETS,
  );
  const timeoutMs = options.timeoutMs ?? ASSET_TIMEOUT_MS;

  const [cssTexts, jsTexts] = await Promise.all([
    Promise.all(
      cssUrls.map(async (url) => ({
        text: await fetchAssetText(url, "css", options.lookupFn, timeoutMs),
      })),
    ),
    Promise.all(
      jsUrls.map(async (url) => ({
        text: await fetchAssetText(url, "js", options.lookupFn, timeoutMs),
      })),
    ),
  ]);

  const css = combineAssetTexts(cssTexts, MAX_CSS_CHARS);
  const js = combineAssetTexts(jsTexts, MAX_JS_CHARS);

  return {
    css: css.text,
    js: js.text,
    fetchedCss: css.fetched,
    fetchedJs: js.fetched,
  };
}
