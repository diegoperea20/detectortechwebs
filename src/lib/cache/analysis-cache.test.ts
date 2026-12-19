import { describe, expect, it } from "vitest";
import { MemoryResultCache } from "./analysis-cache";

describe("MemoryResultCache", () => {
  it("guarda valores y los elimina al expirar el TTL", () => {
    let now = 1_000;
    const cache = new MemoryResultCache<string>(1_000, 10, () => now);

    cache.set("https://example.com/", "resultado");
    expect(cache.get("https://example.com/")).toBe("resultado");

    now += 1_001;
    expect(cache.get("https://example.com/")).toBeUndefined();
    expect(cache.size).toBe(0);
  });

  it("expulsa la entrada más antigua cuando alcanza el máximo", () => {
    const cache = new MemoryResultCache<string>(60_000, 2, () => 0);

    cache.set("a", "A");
    cache.set("b", "B");
    cache.set("c", "C");

    expect(cache.get("a")).toBeUndefined();
    expect(cache.get("b")).toBe("B");
    expect(cache.get("c")).toBe("C");
    expect(cache.size).toBe(2);
  });

  it("permite sobrescribir una clave sin expandir el límite", () => {
    const cache = new MemoryResultCache<string>(60_000, 1, () => 0);

    cache.set("a", "A");
    cache.set("a", "A2");
    expect(cache.size).toBe(1);
    expect(cache.get("a")).toBe("A2");
  });

  it("acepta un TTL por entrada", () => {
    let now = 0;
    const cache = new MemoryResultCache<string>(60_000, 5, () => now);

    cache.set("corta", "valor", 100);
    now = 101;
    expect(cache.get("corta")).toBeUndefined();
  });
});
