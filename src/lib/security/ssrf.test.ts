import { describe, expect, it, vi } from "vitest";
import { SecurityError } from "./errors";
import {
  assertSafeUrl,
  isBlockedHostname,
  isPrivateIp,
  normalizeUrl,
  type LookupFn,
} from "./ssrf";

function expectCode(fn: () => unknown, code: string): void {
  try {
    fn();
    throw new Error("Se esperaba un SecurityError");
  } catch (error) {
    expect(error).toBeInstanceOf(SecurityError);
    expect((error as SecurityError).code).toBe(code);
  }
}

describe("normalizeUrl", () => {
  it("añade https:// cuando falta el esquema", () => {
    expect(normalizeUrl("vercel.com").href).toBe("https://vercel.com/");
    expect(normalizeUrl("  github.com/openai  ").href).toBe(
      "https://github.com/openai",
    );
  });

  it("conserva http explícito, quita el fragmento y normaliza puertos por defecto", () => {
    expect(normalizeUrl("http://example.com:80/foo#bar").href).toBe(
      "http://example.com/foo",
    );
    expect(normalizeUrl("https://example.com:443/foo").href).toBe(
      "https://example.com/foo",
    );
  });

  it("rechaza URL vacías o mal formadas", () => {
    expectCode(() => normalizeUrl("   "), "INVALID_URL");
    expectCode(() => normalizeUrl("http://"), "INVALID_URL");
    expectCode(() => normalizeUrl("esto no es una url"), "INVALID_URL");
  });

  it("rechaza protocolos que no sean http/https", () => {
    expectCode(() => normalizeUrl("ftp://example.com"), "UNSUPPORTED_PROTOCOL");
    expectCode(() => normalizeUrl("javascript:alert(1)"), "UNSUPPORTED_PROTOCOL");
    expectCode(() => normalizeUrl("file:///etc/passwd"), "UNSUPPORTED_PROTOCOL");
  });

  it("rechaza credenciales embebidas", () => {
    expectCode(
      () => normalizeUrl("http://user:pass@example.com"),
      "BLOCKED_CREDENTIALS",
    );
  });

  it("rechaza puertos no estándar", () => {
    expectCode(() => normalizeUrl("http://example.com:8080"), "BLOCKED_PORT");
    expectCode(() => normalizeUrl("https://example.com:3000"), "BLOCKED_PORT");
    expectCode(() => normalizeUrl("http://127.0.0.1:6379"), "BLOCKED_PORT");
  });

  it("rechaza localhost y dominios internos", () => {
    expectCode(() => normalizeUrl("http://localhost"), "BLOCKED_HOST");
    expectCode(() => normalizeUrl("http://localhost:3000"), "BLOCKED_PORT");
    expectCode(() => normalizeUrl("http://api.localhost"), "BLOCKED_HOST");
    expectCode(() => normalizeUrl("http://router.local"), "BLOCKED_HOST");
    expectCode(() => normalizeUrl("http://metadata.google.internal"), "BLOCKED_HOST");
  });

  it("rechaza IPs privadas, loopback, link-local y reservadas", () => {
    const blocked = [
      "http://127.0.0.1",
      "http://0.0.0.0",
      "http://10.0.0.1",
      "http://172.16.0.1",
      "http://169.254.169.254",
      "http://[::1]",
      "http://[::]",
      "http://[fc00::1]",
      "http://[fe80::1]",
      "http://[::ffff:127.0.0.1]",
    ];

    for (const url of blocked) {
      expectCode(() => normalizeUrl(url), "BLOCKED_IP");
    }
  });

  it("acepta URLs públicas", () => {
    expect(normalizeUrl("https://example.com").hostname).toBe("example.com");
    expect(normalizeUrl("https://8.8.8.8").hostname).toBe("8.8.8.8");
    expect(normalizeUrl("https://[2606:4700:4700::1111]").hostname).toBe(
      "[2606:4700:4700::1111]",
    );
  });
});

describe("isPrivateIp", () => {
  it.each([
    "127.0.0.1",
    "127.255.255.255",
    "10.0.0.1",
    "10.255.255.255",
    "172.16.0.0",
    "172.31.255.255",
    "169.254.169.254",
    "0.0.0.0",
    "0.1.2.3",
    "100.64.0.1",
    "100.127.255.255",
    "192.0.0.1",
    "192.0.2.1",
    "198.18.0.1",
    "198.51.100.1",
    "203.0.113.1",
    "224.0.0.1",
    "240.0.0.1",
    "255.255.255.255",
    "::",
    "::1",
    "fc00::1",
    "fd12:3456::1",
    "fe80::1",
    "febf::1",
    "ff02::1",
    "2001:db8::1",
    "::ffff:127.0.0.1",
    "::ffff:7f00:1",
    "64:ff9b::7f00:1",
    "2002:7f00:1::",
    "no-es-una-ip",
    "",
    "[::1]",
  ])("bloquea %s", (ip) => {
    expect(isPrivateIp(ip)).toBe(true);
  });

  it.each([
    "8.8.8.8",
    "1.1.1.1",
    "93.184.216.34",
    "172.15.255.255",
    "172.32.0.0",
    "100.63.255.255",
    "100.128.0.0",
    "192.169.0.1",
    "2606:4700:4700::1111",
    "2001:4860:4860::8888",
    "::ffff:8.8.8.8",
    "2002:0808:0808::",
  ])("permite %s", (ip) => {
    expect(isPrivateIp(ip)).toBe(false);
  });
});

describe("isBlockedHostname", () => {
  it("bloquea localhost, subdominios internos y metadatos", () => {
    expect(isBlockedHostname("localhost")).toBe(true);
    expect(isBlockedHostname("localhost.")).toBe(true);
    expect(isBlockedHostname("app.localhost")).toBe(true);
    expect(isBlockedHostname("servicio.local")).toBe(true);
    expect(isBlockedHostname("metadata.google.internal")).toBe(true);
    expect(isBlockedHostname("example.com")).toBe(false);
  });
});

describe("assertSafeUrl", () => {
  it("acepta un dominio que resuelve solo a IPs públicas", async () => {
    const lookupFn = vi.fn<LookupFn>(async () => [
      { address: "93.184.216.34", family: 4 },
      { address: "2606:2800:220:1:248:1893:25c8:1946", family: 6 },
    ]);

    await expect(
      assertSafeUrl(new URL("https://example.com"), lookupFn),
    ).resolves.toEqual([
      "93.184.216.34",
      "2606:2800:220:1:248:1893:25c8:1946",
    ]);
    expect(lookupFn).toHaveBeenCalledWith("example.com");
  });

  it("rechaza si CUALQUIER IP resuelta es privada", async () => {
    const lookupFn: LookupFn = async () => [
      { address: "93.184.216.34", family: 4 },
      { address: "10.0.0.5", family: 4 },
    ];

    await expect(
      assertSafeUrl(new URL("https://example.com"), lookupFn),
    ).rejects.toMatchObject({ code: "BLOCKED_IP" });
  });

  it("rechaza un literal IP privado sin consultar DNS", async () => {
    const lookupFn = vi.fn<LookupFn>(async () => [
      { address: "8.8.8.8", family: 4 },
    ]);

    await expect(
      assertSafeUrl(new URL("http://127.0.0.1"), lookupFn),
    ).rejects.toMatchObject({ code: "BLOCKED_IP" });
    expect(lookupFn).not.toHaveBeenCalled();
  });

  it("rechaza localhost sin consultar DNS", async () => {
    const lookupFn = vi.fn<LookupFn>(async () => [
      { address: "8.8.8.8", family: 4 },
    ]);

    await expect(
      assertSafeUrl(new URL("http://localhost"), lookupFn),
    ).rejects.toMatchObject({ code: "BLOCKED_HOST" });
    expect(lookupFn).not.toHaveBeenCalled();
  });

  it("devuelve DNS_LOOKUP_FAILED si el dominio no resuelve", async () => {
    const lookupFn: LookupFn = async () => {
      throw new Error("ENOTFOUND");
    };

    await expect(
      assertSafeUrl(new URL("https://no-existe.example"), lookupFn),
    ).rejects.toMatchObject({ code: "DNS_LOOKUP_FAILED" });
  });

  it("rechaza respuestas DNS sin direcciones", async () => {
    const lookupFn: LookupFn = async () => [];
    await expect(
      assertSafeUrl(new URL("https://example.com"), lookupFn),
    ).rejects.toMatchObject({ code: "DNS_LOOKUP_FAILED" });
  });
});
