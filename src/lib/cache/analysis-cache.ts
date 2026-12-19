import type { AnalyzeResult } from "@/lib/types";

export const ANALYSIS_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hora
export const ANALYSIS_CACHE_MAX_ENTRIES = 500;

export interface ResultCache<T> {
  get(key: string): T | undefined;
  set(key: string, value: T, ttlMs?: number): void;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

/**
 * Caché TTL en memoria con límite de entradas y expulsión FIFO.
 * Implementa `ResultCache` para poder sustituirla por Redis/Upstash sin
 * cambiar la ruta de la API.
 */
export class MemoryResultCache<T> implements ResultCache<T> {
  private readonly store = new Map<string, CacheEntry<T>>();

  constructor(
    private readonly defaultTtlMs: number = ANALYSIS_CACHE_TTL_MS,
    private readonly maxEntries: number = ANALYSIS_CACHE_MAX_ENTRIES,
    private readonly now: () => number = Date.now,
  ) {}

  get(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) {
      return undefined;
    }

    if (entry.expiresAt <= this.now()) {
      this.store.delete(key);
      return undefined;
    }

    return entry.value;
  }

  set(key: string, value: T, ttlMs: number = this.defaultTtlMs): void {
    if (!this.store.has(key) && this.store.size >= this.maxEntries) {
      this.pruneExpired();
    }

    if (!this.store.has(key) && this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }

    this.store.set(key, { value, expiresAt: this.now() + ttlMs });
  }

  clear(): void {
    this.store.clear();
  }

  get size(): number {
    return this.store.size;
  }

  private pruneExpired(): void {
    const currentTime = this.now();
    for (const [key, entry] of this.store) {
      if (entry.expiresAt <= currentTime) {
        this.store.delete(key);
      }
    }
  }
}

// Singleton en globalThis para sobrevivir al hot-reload de desarrollo.
const globalForCache = globalThis as typeof globalThis & {
  __detectortechwebsCache?: MemoryResultCache<AnalyzeResult>;
};

export const analysisCache: MemoryResultCache<AnalyzeResult> =
  globalForCache.__detectortechwebsCache ??
  new MemoryResultCache<AnalyzeResult>();

globalForCache.__detectortechwebsCache = analysisCache;
