import { SecurityError } from "./errors";
import {
  assertSafeUrl,
  normalizeUrl,
  resolveRedirectUrl,
  type LookupFn,
} from "./ssrf";

export const REQUEST_TIMEOUT_MS = 8_000;
export const MAX_REDIRECTS = 5;

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export interface SafeFetchOptions {
  lookupFn?: LookupFn;
  timeoutMs?: number;
  /** Cabecera `Accept` a enviar. Por defecto, HTML. */
  accept?: string;
}

export interface SafeFetchResult {
  response: Response;
  finalUrl: string;
  redirects: number;
  responseTimeMs: number;
}

/**
 * Realiza un GET con protección SSRF:
 * - Normaliza y valida la URL inicial.
 * - Resuelve DNS y comprueba IPs antes de cada salto.
 * - Sigue redirecciones manualmente (máx. 5) revalidando cada destino.
 * - Aplica un timeout total de 8 s.
 */
export async function safeFetch(
  rawUrl: string,
  options: SafeFetchOptions = {},
): Promise<SafeFetchResult> {
  const startedAt = Date.now();
  const signal = AbortSignal.timeout(options.timeoutMs ?? REQUEST_TIMEOUT_MS);
  const lookupFn = options.lookupFn;

  let currentUrl = normalizeUrl(rawUrl);
  let redirects = 0;

  while (true) {
    // Se revalida en cada iteración, incluida la primera.
    await assertSafeUrl(currentUrl, lookupFn);

    const response = await fetch(currentUrl, {
      method: "GET",
      redirect: "manual",
      signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept:
          options.accept ??
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "es-ES,es;q=0.9,en;q=0.8",
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      },
    });

    const isRedirect = response.status >= 300 && response.status < 400;
    const location = response.headers.get("location");

    if (!isRedirect || !location) {
      return {
        response,
        finalUrl: currentUrl.href,
        redirects,
        responseTimeMs: Date.now() - startedAt,
      };
    }

    if (redirects >= MAX_REDIRECTS) {
      await response.body?.cancel().catch(() => undefined);
      throw new SecurityError(
        "TOO_MANY_REDIRECTS",
        "El sitio superó el máximo de 5 redirecciones.",
      );
    }

    const nextUrl = resolveRedirectUrl(currentUrl, location);
    // Importante: liberar el cuerpo de la respuesta 3xx antes de continuar.
    await response.body?.cancel().catch(() => undefined);

    currentUrl = nextUrl;
    redirects += 1;
  }
}
