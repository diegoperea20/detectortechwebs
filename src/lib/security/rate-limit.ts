export const RATE_LIMIT_MAX = 20;
export const RATE_LIMIT_WINDOW_MS = 60_000;

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

/**
 * Almacén en memoria por proceso. En Vercel cada instancia tiene su propio
 * contador; para límites globales habría que sustituirlo por Redis/Upstash.
 */
const buckets = new Map<string, number[]>();

/** Ventana deslizante de 20 peticiones por minuto. */
export function checkRateLimit(
  identifier: string,
  now: number = Date.now(),
): RateLimitResult {
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (buckets.get(identifier) ?? []).filter(
    (timestamp) => timestamp > windowStart,
  );

  if (timestamps.length >= RATE_LIMIT_MAX) {
    const oldest = timestamps[0] ?? now;
    const resetAt = oldest + RATE_LIMIT_WINDOW_MS;
    buckets.set(identifier, timestamps);

    return {
      allowed: false,
      limit: RATE_LIMIT_MAX,
      remaining: 0,
      resetAt,
      retryAfterSeconds: Math.max(1, Math.ceil((resetAt - now) / 1000)),
    };
  }

  timestamps.push(now);
  buckets.set(identifier, timestamps);

  // Limpieza oportunista para que el Map no crezca sin control.
  if (buckets.size > 10_000) {
    for (const [key, values] of buckets) {
      const isExpired = values.every((timestamp) => timestamp <= windowStart);
      if (isExpired) {
        buckets.delete(key);
      }
    }
  }

  return {
    allowed: true,
    limit: RATE_LIMIT_MAX,
    remaining: RATE_LIMIT_MAX - timestamps.length,
    resetAt: (timestamps[0] ?? now) + RATE_LIMIT_WINDOW_MS,
    retryAfterSeconds: 0,
  };
}

/** Solo para tests: vacía los contadores en memoria. */
export function resetRateLimit(): void {
  buckets.clear();
}

/** Obtiene la IP del cliente a partir de las cabeceras habituales de proxy. */
export function getClientIp(request: Request): string {
  const candidates = [
    request.headers.get("cf-connecting-ip"),
    request.headers.get("x-real-ip"),
    request.headers.get("x-forwarded-for")?.split(",")[0],
  ];

  for (const candidate of candidates) {
    const ip = candidate?.trim();
    if (ip) {
      return ip;
    }
  }

  return "unknown";
}
