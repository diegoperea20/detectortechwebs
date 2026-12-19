import { NextRequest } from "next/server";
import { z } from "zod";
import { analysisCache } from "@/lib/cache/analysis-cache";
import { detectTechnologies } from "@/lib/detector/detect";
import {
  extractCssResourceUrls,
  extractFeatures,
  extractLinkHeaderUrls,
} from "@/lib/detector/extract";
import { collectAssets } from "@/lib/http/asset-fetcher";
import { readBodyWithLimit } from "@/lib/http/read-body";
import { SecurityError, type SecurityErrorCode } from "@/lib/security/errors";
import {
  checkRateLimit,
  getClientIp,
  type RateLimitResult,
} from "@/lib/security/rate-limit";
import { safeFetch } from "@/lib/security/safe-fetch";
import { normalizeUrl } from "@/lib/security/ssrf";
import type { AnalyzeResult, ApiErrorBody } from "@/lib/types";

// Esta ruta usa APIs de Node (dns, net, streams) y nunca debe ir a edge.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4_096;

const analyzeRequestSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "La URL es obligatoria.")
    .max(2_048, "La URL es demasiado larga."),
});

const STATUS_BY_SECURITY_CODE: Record<SecurityErrorCode, number> = {
  INVALID_URL: 400,
  UNSUPPORTED_PROTOCOL: 400,
  BLOCKED_CREDENTIALS: 400,
  BLOCKED_PORT: 403,
  BLOCKED_HOST: 403,
  BLOCKED_IP: 403,
  DNS_LOOKUP_FAILED: 502,
  TOO_MANY_REDIRECTS: 502,
};

function jsonError(
  code: string,
  message: string,
  status: number,
  headers: Record<string, string> = {},
  siteStatus?: number,
): Response {
  const body: ApiErrorBody = {
    error: {
      code,
      message,
      ...(siteStatus !== undefined ? { status: siteStatus } : {}),
    },
  };

  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
  };
}

function collectHeaders(headers: Headers): Record<string, string> {
  const record: Record<string, string> = {};
  headers.forEach((value, key) => {
    const name = key.toLowerCase();
    const previous = record[name];
    record[name] = previous ? `${previous}, ${value}` : value;
  });
  return record;
}

function collectCookies(headers: Headers): string[] {
  // `getSetCookie` existe en Node 20+, pero no está en la lib DOM de TS.
  const headersWithCookies = headers as Headers & {
    getSetCookie?: () => string[];
  };

  if (typeof headersWithCookies.getSetCookie === "function") {
    return headersWithCookies.getSetCookie();
  }

  const combined = headers.get("set-cookie");
  if (!combined) {
    return [];
  }

  return combined
    .split(/,(?=\s*[^;,=\s]+=)/)
    .map((cookie) => cookie.trim())
    .filter(Boolean);
}

function isTimeoutError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  if (error.name === "TimeoutError" || error.name === "AbortError") {
    return true;
  }
  const cause: unknown = (error as Error & { cause?: unknown }).cause;
  return (
    cause instanceof Error &&
    (cause.name === "TimeoutError" || cause.name === "AbortError")
  );
}

function securityErrorResponse(error: SecurityError): Response {
  const status = STATUS_BY_SECURITY_CODE[error.code] ?? 400;
  return jsonError(error.code, error.message, status);
}

export async function POST(request: NextRequest): Promise<Response> {
  // 1. Rate limiting por IP (20 peticiones/minuto).
  const ip = getClientIp(request);
  const rateLimit = checkRateLimit(ip);
  const limitHeaders = rateLimitHeaders(rateLimit);

  if (!rateLimit.allowed) {
    return jsonError(
      "RATE_LIMITED",
      "Demasiadas peticiones. Espera un minuto antes de volver a intentarlo.",
      429,
      {
        ...limitHeaders,
        "Retry-After": String(rateLimit.retryAfterSeconds),
      },
    );
  }

  // 2. Lectura y validación del cuerpo con Zod.
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return jsonError(
      "INVALID_BODY",
      "El cuerpo de la petición es demasiado grande.",
      413,
      limitHeaders,
    );
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return jsonError(
      "INVALID_BODY",
      "No se pudo leer el cuerpo de la petición.",
      400,
      limitHeaders,
    );
  }

  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return jsonError(
      "INVALID_BODY",
      "El cuerpo de la petición es demasiado grande.",
      413,
      limitHeaders,
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawBody);
  } catch {
    return jsonError(
      "INVALID_BODY",
      "El cuerpo debe ser un JSON válido con el campo `url`.",
      400,
      limitHeaders,
    );
  }

  const parsed = analyzeRequestSchema.safeParse(parsedBody);
  if (!parsed.success) {
    return jsonError(
      "INVALID_BODY",
      parsed.error.issues[0]?.message ?? "El cuerpo de la petición no es válido.",
      400,
      limitHeaders,
    );
  }

  // 3. Normalización de la URL de entrada.
  let inputUrl: URL;
  try {
    inputUrl = normalizeUrl(parsed.data.url);
  } catch (error) {
    if (error instanceof SecurityError) {
      return securityErrorResponse(error);
    }
    throw error;
  }

  // 4. Caché por URL normalizada (TTL 1 hora).
  const cacheKey = inputUrl.toString();
  const cached = analysisCache.get(cacheKey);
  if (cached) {
    return Response.json(cached, {
      headers: {
        "Cache-Control": "no-store",
        "X-Cache": "HIT",
        ...limitHeaders,
      },
    });
  }

  // 5. Fetch seguro, extracción y detección.
  const startedAt = Date.now();

  try {
    const { response, finalUrl } = await safeFetch(inputUrl.href);

    if (
      response.status === 401 ||
      response.status === 403 ||
      response.status === 429
    ) {
      await response.body?.cancel().catch(() => undefined);
      return jsonError(
        "SITE_BLOCKED",
        `El sitio respondió con ${response.status} y bloqueó la petición. Puede estar protegiéndose frente a bots.`,
        502,
        limitHeaders,
        response.status,
      );
    }

    const html = await readBodyWithLimit(response);
    const headers = collectHeaders(response.headers);
    const cookies = collectCookies(response.headers);
    const features = extractFeatures(html, finalUrl);
    const assets = await collectAssets({
      stylesheets: features.stylesheets,
      sourceScripts: features.sourceScripts,
      baseUrl: finalUrl,
    });

    const combinedJs = [features.inlineScripts, assets.js]
      .filter((part) => part.length > 0)
      .join("\n");
    const combinedCss = [features.inlineStyles, assets.css]
      .filter((part) => part.length > 0)
      .join("\n");
    const resources = [
      ...new Set([
        ...features.resources,
        ...extractLinkHeaderUrls(headers.link, finalUrl),
        ...extractCssResourceUrls(combinedCss, finalUrl),
      ]),
    ].slice(0, 500);

    const technologies = detectTechnologies({
      url: finalUrl,
      headers,
      cookies,
      html,
      scripts: features.scripts,
      resources,
      css: combinedCss,
      classes: features.classes,
      meta: features.meta,
      js: combinedJs,
    });

    const result: AnalyzeResult = {
      url: cacheKey,
      finalUrl,
      status: response.status,
      responseTimeMs: Date.now() - startedAt,
      technologies,
    };

    analysisCache.set(cacheKey, result);

    return Response.json(result, {
      headers: {
        "Cache-Control": "no-store",
        "X-Cache": "MISS",
        ...limitHeaders,
      },
    });
  } catch (error) {
    if (error instanceof SecurityError) {
      return securityErrorResponse(error);
    }

    if (isTimeoutError(error)) {
      return jsonError(
        "TIMEOUT",
        "El sitio tardó más de 8 segundos en responder.",
        504,
        limitHeaders,
      );
    }

    return jsonError(
      "FETCH_FAILED",
      "No se pudo conectar con el sitio. Comprueba la URL e inténtalo de nuevo.",
      502,
      limitHeaders,
    );
  }
}
