import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { SecurityError } from "./errors";

export interface LookupAddress {
  address: string;
  family: number;
}

export type LookupFn = (hostname: string) => Promise<LookupAddress[]>;

/** Resolución DNS real; inyectable en tests para evitar depender de la red. */
const dnsLookup: LookupFn = async (hostname) => {
  const addresses = await lookup(hostname, { all: true, verbatim: true });
  return addresses.map((entry) => ({
    address: entry.address,
    family: entry.family,
  }));
};

function stripIpv6Brackets(hostname: string): string {
  return hostname.startsWith("[") && hostname.endsWith("]")
    ? hostname.slice(1, -1)
    : hostname;
}

function parseIpv4(ip: string): [number, number, number, number] | null {
  const parts = ip.split(".");
  if (parts.length !== 4) {
    return null;
  }

  const octets: number[] = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) {
      return null;
    }
    const value = Number(part);
    if (value < 0 || value > 255) {
      return null;
    }
    octets.push(value);
  }

  const [a, b, c, d] = octets;
  if (a === undefined || b === undefined || c === undefined || d === undefined) {
    return null;
  }
  return [a, b, c, d];
}

function isPrivateIpv4([a, b, c]: [number, number, number, number]): boolean {
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
  if (a === 127) return true; // 127.0.0.0/8
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 (link-local / metadata)
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 203 && b === 0 && c === 113) return true; // 203.0.113.0/24
  if (a >= 224) return true; // multicast 224/4 + reservado 240/4
  return false;
}

/** Expande una IPv6 a 8 grupos de 16 bits. Soporta `::` e IPv4 embebida. */
function expandIpv6(input: string): number[] | null {
  const ip = (input.split("%")[0] ?? "").toLowerCase();
  const parts = ip.split("::");
  if (parts.length > 2) {
    return null;
  }

  const parseSide = (side: string): number[] | null => {
    if (side === "") {
      return [];
    }

    const groups: number[] = [];
    const segments = side.split(":");
    for (let index = 0; index < segments.length; index += 1) {
      const segment = segments[index];
      if (segment === undefined || segment === "") {
        return null;
      }

      if (segment.includes(".")) {
        // La IPv4 embebida solo es válida como último segmento.
        if (index !== segments.length - 1) {
          return null;
        }
        const v4 = parseIpv4(segment);
        if (!v4) {
          return null;
        }
        groups.push((v4[0] << 8) | v4[1], (v4[2] << 8) | v4[3]);
        continue;
      }

      if (!/^[0-9a-f]{1,4}$/.test(segment)) {
        return null;
      }
      groups.push(Number.parseInt(segment, 16));
    }
    return groups;
  };

  const head = parseSide(parts[0] ?? "");
  if (!head) {
    return null;
  }

  if (parts.length === 1) {
    return head.length === 8 ? head : null;
  }

  const tail = parseSide(parts[1] ?? "");
  if (!tail) {
    return null;
  }

  const missing = 8 - head.length - tail.length;
  if (missing < 1) {
    return null;
  }

  return [...head, ...new Array<number>(missing).fill(0), ...tail];
}

function ipv4FromGroups(high: number, low: number): [number, number, number, number] {
  return [high >> 8, high & 0xff, low >> 8, low & 0xff];
}

function isPrivateIpv6(groups: number[]): boolean {
  const [g0, g1, g2, g3, g4, g5, g6, g7] = groups;
  if (
    g0 === undefined ||
    g1 === undefined ||
    g2 === undefined ||
    g3 === undefined ||
    g4 === undefined ||
    g5 === undefined ||
    g6 === undefined ||
    g7 === undefined
  ) {
    return true;
  }

  // ::/80: incluye ::, ::1, IPv4-compatible y IPv4-mapped (::ffff:0:0/96).
  if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0) {
    if (g5 === 0xffff) {
      return isPrivateIpv4(ipv4FromGroups(g6, g7));
    }
    return true;
  }

  // NAT64 64:ff9b::/96.
  if (g0 === 0x0064 && g1 === 0xff9b && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0) {
    return isPrivateIpv4(ipv4FromGroups(g6, g7));
  }

  // ULA fc00::/7.
  if ((g0 & 0xfe00) === 0xfc00) return true;
  // Link-local fe80::/10.
  if ((g0 & 0xffc0) === 0xfe80) return true;
  // Site-local obsoleto fec0::/10.
  if ((g0 & 0xffc0) === 0xfec0) return true;
  // Multicast ff00::/8.
  if ((g0 & 0xff00) === 0xff00) return true;
  // Documentación 2001:db8::/32.
  if (g0 === 0x2001 && g1 === 0x0db8) return true;
  // 6to4 2002::/16: bloquea si la IPv4 embebida es privada.
  if (g0 === 0x2002) {
    return isPrivateIpv4(ipv4FromGroups(g1, g2));
  }

  return false;
}

/**
 * Devuelve `true` si la IP es privada, loopback, link-local, multicast,
 * reservada o inválida. Ante cualquier duda bloquea por defecto.
 */
export function isPrivateIp(input: string): boolean {
  const ip = stripIpv6Brackets(input.trim()).split("%")[0] ?? "";
  const version = isIP(ip);

  if (version === 4) {
    const parsed = parseIpv4(ip);
    return parsed ? isPrivateIpv4(parsed) : true;
  }

  if (version === 6) {
    const groups = expandIpv6(ip);
    return groups ? isPrivateIpv6(groups) : true;
  }

  return true;
}

/** Hosts explícitamente prohibidos (además de cualquier IP privada). */
export function isBlockedHostname(hostname: string): boolean {
  const host = stripIpv6Brackets(hostname).toLowerCase().replace(/\.$/, "");
  if (!host) return true;
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  if (
    host === "metadata.google.internal" ||
    host === "metadata" ||
    host === "instance-data"
  ) {
    return true;
  }
  if (
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".home.arpa")
  ) {
    return true;
  }
  return false;
}

/** Valida protocolo, credenciales, puerto y host de una URL ya parseada. */
export function validateUrl(url: URL): void {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new SecurityError(
      "UNSUPPORTED_PROTOCOL",
      "Solo se admiten URLs con protocolo http o https.",
    );
  }

  if (url.username || url.password) {
    throw new SecurityError(
      "BLOCKED_CREDENTIALS",
      "La URL no puede incluir usuario ni contraseña.",
    );
  }

  if (url.port && url.port !== "80" && url.port !== "443") {
    throw new SecurityError(
      "BLOCKED_PORT",
      "Solo se permiten los puertos 80 y 443.",
    );
  }

  const rawHost = url.hostname.toLowerCase();
  if (!rawHost) {
    throw new SecurityError("INVALID_URL", "La URL no tiene host.");
  }

  if (isBlockedHostname(rawHost)) {
    throw new SecurityError(
      "BLOCKED_HOST",
      "El host no está permitido (localhost o dominio interno).",
    );
  }

  const host = stripIpv6Brackets(rawHost);
  if (isIP(host) !== 0 && isPrivateIp(host)) {
    throw new SecurityError(
      "BLOCKED_IP",
      "La IP de destino es privada o reservada.",
    );
  }
}

/**
 * Normaliza la URL del usuario: recorta espacios, añade `https://` si falta
 * esquema, valida la forma y elimina el fragmento.
 */
export function normalizeUrl(raw: string): URL {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new SecurityError("INVALID_URL", "La URL está vacía.");
  }

  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw new SecurityError("INVALID_URL", "La URL no es válida.");
  }

  validateUrl(url);
  url.hash = "";
  return url;
}

/**
 * Resuelve el DNS y comprueba que TODAS las direcciones sean públicas.
 * Si el host es un literal IP no consulta DNS. Devuelve las IPs validadas.
 */
export async function assertSafeUrl(
  url: URL,
  lookupFn: LookupFn = dnsLookup,
): Promise<string[]> {
  validateUrl(url);

  const host = stripIpv6Brackets(url.hostname).toLowerCase();
  if (isIP(host) !== 0) {
    if (isPrivateIp(host)) {
      throw new SecurityError(
        "BLOCKED_IP",
        "La IP de destino es privada o reservada.",
      );
    }
    return [host];
  }

  let addresses: LookupAddress[];
  try {
    addresses = await lookupFn(host);
  } catch {
    throw new SecurityError(
      "DNS_LOOKUP_FAILED",
      "No se pudo resolver el dominio del sitio.",
    );
  }

  if (addresses.length === 0) {
    throw new SecurityError(
      "DNS_LOOKUP_FAILED",
      "El dominio no tiene direcciones IP asociadas.",
    );
  }

  const resolved: string[] = [];
  for (const entry of addresses) {
    if (isIP(entry.address) === 0) {
      throw new SecurityError(
        "DNS_LOOKUP_FAILED",
        "El DNS devolvió una dirección IP inválida.",
      );
    }
    if (isPrivateIp(entry.address)) {
      throw new SecurityError(
        "BLOCKED_IP",
        "El dominio resuelve a una IP privada o reservada.",
      );
    }
    resolved.push(entry.address);
  }

  return resolved;
}

/** Resuelve el destino de una redirección relativa o absoluta y lo valida. */
export function resolveRedirectUrl(current: URL, location: string): URL {
  let next: URL;
  try {
    next = new URL(location, current);
  } catch {
    throw new SecurityError(
      "INVALID_URL",
      "La redirección apunta a una URL inválida.",
    );
  }
  return normalizeUrl(next.href);
}
