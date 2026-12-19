import { beforeEach, describe, expect, it } from "vitest";
import {
  checkRateLimit,
  getClientIp,
  RATE_LIMIT_MAX,
  resetRateLimit,
} from "./rate-limit";

describe("checkRateLimit", () => {
  beforeEach(() => {
    resetRateLimit();
  });

  it("permite 20 peticiones por minuto y bloquea la 21", () => {
    const start = 1_000_000;

    for (let i = 0; i < RATE_LIMIT_MAX; i += 1) {
      const result = checkRateLimit("1.2.3.4", start + i);
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(RATE_LIMIT_MAX - i - 1);
    }

    const blocked = checkRateLimit("1.2.3.4", start + 20);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("libera peticiones al pasar la ventana de 60 segundos", () => {
    const start = 2_000_000;

    for (let i = 0; i < RATE_LIMIT_MAX; i += 1) {
      expect(checkRateLimit("5.6.7.8", start + i).allowed).toBe(true);
    }
    expect(checkRateLimit("5.6.7.8", start + 20).allowed).toBe(false);
    expect(checkRateLimit("5.6.7.8", start + 60_001).allowed).toBe(true);
  });

  it("aísla los contadores por identificador", () => {
    const now = 3_000_000;
    for (let i = 0; i < RATE_LIMIT_MAX; i += 1) {
      checkRateLimit("ip-a", now + i);
    }
    expect(checkRateLimit("ip-a", now + 20).allowed).toBe(false);
    expect(checkRateLimit("ip-b", now + 20).allowed).toBe(true);
  });
});

describe("getClientIp", () => {
  it("prioriza cf-connecting-ip y luego x-forwarded-for", () => {
    const cfRequest = new Request("https://local.test", {
      headers: {
        "cf-connecting-ip": "9.9.9.9",
        "x-forwarded-for": "1.1.1.1, 2.2.2.2",
      },
    });
    expect(getClientIp(cfRequest)).toBe("9.9.9.9");

    const forwardedRequest = new Request("https://local.test", {
      headers: { "x-forwarded-for": "1.1.1.1, 2.2.2.2" },
    });
    expect(getClientIp(forwardedRequest)).toBe("1.1.1.1");

    const emptyRequest = new Request("https://local.test");
    expect(getClientIp(emptyRequest)).toBe("unknown");
  });
});
