export interface ExtractedFeatures {
  /** Meta tags indexadas por `name`, `property` o `http-equiv`. */
  meta: Record<string, string>;
  /** URLs absolutas de recursos `<link href>` y `<script src>`. */
  scripts: string[];
  /** URLs absolutas de imágenes, iframes, medios y CSS. */
  resources: string[];
  /** URLs absolutas de hojas de estilo enlazadas. */
  stylesheets: string[];
  /** URLs absolutas de scripts externos y `modulepreload`. */
  sourceScripts: string[];
  /** Contenido concatenado de los scripts inline. */
  inlineScripts: string;
  /** Contenido concatenado de los bloques `<style>`. */
  inlineStyles: string;
  /** Tokens únicos de atributos `class` del HTML. */
  classes: string[];
}

const MAX_META_TAGS = 150;
const MAX_URLS = 500;
const MAX_ASSETS_PER_KIND = 40;
const MAX_INLINE_SCRIPT_CHARS = 500_000;
const MAX_INLINE_STYLE_CHARS = 400_000;
const MAX_CLASS_TOKENS = 5_000;
const MAX_CLASS_CHARS = 80_000;
const MAX_TAGS_FOR_CLASSES = 8_000;
const MAX_RESOURCES = 300;
const MAX_CSS_URLS = 200;

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

function decodeHtmlEntities(value: string): string {
  return value.replace(
    /&(#x?[0-9a-f]+|[a-z]+);/gi,
    (match: string, entity: string) => {
      if (entity.startsWith("#")) {
        const isHex = entity[1]?.toLowerCase() === "x";
        const digits = isHex ? entity.slice(2) : entity.slice(1);
        const codePoint = Number.parseInt(digits, isHex ? 16 : 10);
        if (
          Number.isFinite(codePoint) &&
          codePoint >= 0 &&
          codePoint <= 0x10ffff
        ) {
          try {
            return String.fromCodePoint(codePoint);
          } catch {
            return match;
          }
        }
        return match;
      }

      return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
    },
  );
}

const ATTRIBUTE_REGEX =
  /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;

/** Extrae los atributos de una etiqueta HTML de apertura. */
export function parseAttributes(tag: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  ATTRIBUTE_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null = ATTRIBUTE_REGEX.exec(tag);
  while (match !== null) {
    const name = match[1]?.toLowerCase();
    const rawValue = match[2] ?? match[3] ?? match[4] ?? "";
    if (name && !(name in attributes)) {
      attributes[name] = decodeHtmlEntities(rawValue);
    }
    match = ATTRIBUTE_REGEX.exec(tag);
  }

  return attributes;
}

/** Extrae `<meta name|property|http-equiv content>` como mapa clave → valor. */
export function extractMetaTags(html: string): Record<string, string> {
  const meta: Record<string, string> = {};
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];

  for (const tag of tags) {
    const attrs = parseAttributes(tag);
    const rawKey =
      attrs.name ??
      attrs.property ??
      attrs["http-equiv"] ??
      (attrs.charset ? "charset" : undefined);
    if (!rawKey) {
      continue;
    }

    const key = rawKey.trim().toLowerCase();
    const value = attrs.content ?? attrs.charset ?? "";
    if (!key || !value) {
      continue;
    }

    const previous = meta[key];
    if (previous === undefined && Object.keys(meta).length >= MAX_META_TAGS) {
      continue;
    }
    meta[key] = previous ? `${previous} ${value}` : value;
  }

  return meta;
}

/**
 * Las etiquetas `<link rel="prefetch">` de frameworks como Next.js apuntan a
 * páginas de navegación, no a recursos del sitio. Incluirlas generaría falsos
 * positivos (por ejemplo, un enlace a /docs/frameworks/fastapi).
 */
const NON_RESOURCE_LINK_RELS = new Set([
  "prefetch",
  "prerender",
  "preconnect",
  "dns-prefetch",
  "canonical",
  "alternate",
  "next",
  "prev",
  "search",
  "author",
  "help",
  "license",
  "pingback",
  "webmention",
  "me",
]);

function getLinkRelTokens(attributes: Record<string, string>): string[] {
  return (attributes.rel ?? "").toLowerCase().trim().split(/\s+/).filter(Boolean);
}

function isResourceLink(attributes: Record<string, string>): boolean {
  const rel = getLinkRelTokens(attributes);
  if (rel.length === 0) {
    return true;
  }
  return !rel.some((token) => NON_RESOURCE_LINK_RELS.has(token));
}

/** Resuelve una URL relativa y descarta esquemas que no sean http(s). */
export function resolveUrl(value: string, baseUrl: string): string | null {
  const trimmed = value.trim();
  if (
    !trimmed ||
    trimmed.startsWith("#") ||
    /^(?:data|javascript|mailto|tel|blob):/i.test(trimmed)
  ) {
    return null;
  }

  try {
    const url = new URL(trimmed, baseUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}

function hasAssetExtension(url: string, extensions: string[]): boolean {
  try {
    const pathname = new URL(url).pathname.toLowerCase();
    return extensions.some((extension) => pathname.endsWith(extension));
  } catch {
    return false;
  }
}

/**
 * Extrae URLs de `url(...)` y `@import "..."` dentro de CSS (inline o
 * descargado) y las resuelve contra la URL base. Los data URIs y esquemas no
 * HTTP(S) se descartan automáticamente.
 */
export function extractCssResourceUrls(
  css: string,
  baseUrl: string,
  maxUrls: number = MAX_CSS_URLS,
): string[] {
  const urls = new Set<string>();

  const add = (value: string | undefined): void => {
    if (!value || urls.size >= maxUrls) {
      return;
    }
    const resolved = resolveUrl(value, baseUrl);
    if (resolved) {
      urls.add(resolved);
    }
  };

  const urlRegex = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"'\s]+))\s*\)/gi;
  let match: RegExpExecArray | null = urlRegex.exec(css);
  while (match !== null && urls.size < maxUrls) {
    add(match[1] ?? match[2] ?? match[3]);
    match = urlRegex.exec(css);
  }

  const importRegex = /@import\s+(?:"([^"]+)"|'([^']+)')/gi;
  match = importRegex.exec(css);
  while (match !== null && urls.size < maxUrls) {
    add(match[1] ?? match[2]);
    match = importRegex.exec(css);
  }

  return [...urls];
}

/**
 * Extrae URLs de la cabecera HTTP `Link` (preloads, estilos, fuentes) para
 * sumarlas a los recursos inspeccionables.
 */
export function extractLinkHeaderUrls(
  linkHeader: string | undefined,
  baseUrl: string,
  maxUrls: number = 50,
): string[] {
  if (!linkHeader) {
    return [];
  }

  const urls = new Set<string>();
  const linkRegex = /<([^>]+)>/g;
  let match: RegExpExecArray | null = linkRegex.exec(linkHeader);
  while (match !== null && urls.size < maxUrls) {
    const resolved = resolveUrl(match[1] ?? "", baseUrl);
    if (resolved) {
      urls.add(resolved);
    }
    match = linkRegex.exec(linkHeader);
  }

  return [...urls];
}

function extractSrcsetUrls(srcset: string): string[] {
  // Un srcset con data URIs puede contener comas dentro de la propia URL;
  // en ese caso se omite para no generar URLs relativas corruptas.
  if (/data:/i.test(srcset)) {
    return [];
  }

  const urls: string[] = [];
  for (const candidate of srcset.split(",")) {
    const url = candidate.trim().split(/\s+/)[0];
    if (url) {
      urls.push(url);
    }
  }
  return urls;
}

const RESOURCE_ATTRIBUTES_BY_TAG: Record<string, string[]> = {
  img: ["src", "srcset", "data-src", "data-srcset"],
  source: ["src", "srcset", "data-src", "data-srcset"],
  video: ["src", "poster"],
  audio: ["src"],
  track: ["src"],
  iframe: ["src", "data-src"],
  embed: ["src"],
  object: ["data"],
  input: ["src"],
  image: ["href", "xlink:href"],
  use: ["href", "xlink:href"],
};

function extractResourceUrlsFromMarkup(
  markup: string,
  baseUrl: string,
): string[] {
  const urls = new Set<string>();

  const add = (value: string | undefined): void => {
    if (!value || urls.size >= MAX_RESOURCES) {
      return;
    }
    const resolved = resolveUrl(value, baseUrl);
    if (resolved) {
      urls.add(resolved);
    }
  };

  const tagRegex =
    /<(img|source|video|audio|track|iframe|embed|object|input|image|use)\b[^>]*>/gi;
  let match: RegExpExecArray | null = tagRegex.exec(markup);
  while (match !== null && urls.size < MAX_RESOURCES) {
    const tagName = (match[1] ?? "").toLowerCase();
    const attrs = parseAttributes(match[0]);
    if (tagName === "input" && attrs.type?.toLowerCase() !== "image") {
      match = tagRegex.exec(markup);
      continue;
    }

    for (const attrName of RESOURCE_ATTRIBUTES_BY_TAG[tagName] ?? []) {
      const value = attrs[attrName];
      if (!value) {
        continue;
      }
      if (attrName === "srcset" || attrName === "data-srcset") {
        for (const candidate of extractSrcsetUrls(value)) {
          add(candidate);
        }
      } else {
        add(value);
      }
    }
    match = tagRegex.exec(markup);
  }

  // `style="background-image:url(...)"` también puede revelar CDNs de
  // imágenes o fuentes.
  const styleAttrRegex = /\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let styleMatch: RegExpExecArray | null = styleAttrRegex.exec(markup);
  while (styleMatch !== null && urls.size < MAX_RESOURCES) {
    const css = styleMatch[1] ?? styleMatch[2] ?? "";
    for (const url of extractCssResourceUrls(css, baseUrl, 20)) {
      if (urls.size >= MAX_RESOURCES) {
        break;
      }
      urls.add(url);
    }
    styleMatch = styleAttrRegex.exec(markup);
  }

  return [...urls];
}

function extractInlineStyles(html: string): string {
  const parts: string[] = [];
  let chars = 0;

  const styleRegex = /<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi;
  let match: RegExpExecArray | null = styleRegex.exec(html);
  while (match !== null) {
    const openTagEnd = match[0].indexOf(">");
    const attrs = parseAttributes(
      openTagEnd >= 0 ? match[0].slice(0, openTagEnd + 1) : "",
    );
    const content = match[1] ?? "";
    const isCss = !attrs.type || /css/i.test(attrs.type);

    if (isCss && content.trim() && chars < MAX_INLINE_STYLE_CHARS) {
      const remaining = MAX_INLINE_STYLE_CHARS - chars;
      const prefix = attrs.media ? `/* media="${attrs.media}" */\n` : "";
      const slice = (prefix + content).slice(0, remaining);
      parts.push(slice);
      chars += slice.length;
    }

    match = styleRegex.exec(html);
  }

  return parts.join("\n");
}

function extractClasses(markup: string): string[] {
  const classes = new Set<string>();
  let totalChars = 0;
  let tags = 0;

  const tagRegex = /<[a-zA-Z][^>]*>/g;
  let match: RegExpExecArray | null = tagRegex.exec(markup);
  while (match !== null && tags < MAX_TAGS_FOR_CLASSES && classes.size < MAX_CLASS_TOKENS) {
    tags += 1;
    const attrs = parseAttributes(match[0]);
    const rawClass = attrs.class;
    if (rawClass) {
      for (const token of rawClass.split(/\s+/)) {
        if (!token || token.length > 250) {
          continue;
        }
        if (!classes.has(token)) {
          if (totalChars + token.length + 1 > MAX_CLASS_CHARS) {
            break;
          }
          classes.add(token);
          totalChars += token.length + 1;
          if (classes.size >= MAX_CLASS_TOKENS) {
            break;
          }
        }
      }
    }
    match = tagRegex.exec(markup);
  }

  return [...classes];
}

/**
 * Extrae meta tags, URLs de recursos, clases, CSS inline y scripts del HTML.
 * Los comentarios y el contenido de scripts/styles se excluyen de los escaneos
 * de etiquetas para reducir falsos positivos.
 */
export function extractFeatures(
  html: string,
  baseUrl: string,
): ExtractedFeatures {
  const cleaned = html.replace(/<!--[\s\S]*?-->/g, "");

  const allUrls = new Set<string>();
  const stylesheets = new Set<string>();
  const sourceScripts = new Set<string>();
  const inlineParts: string[] = [];
  let inlineChars = 0;

  const addUrl = (value: string, target?: Set<string>): void => {
    if (allUrls.size < MAX_URLS) {
      allUrls.add(value);
    }
    if (target && target.size < MAX_ASSETS_PER_KIND) {
      target.add(value);
    }
  };

  const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  let scriptMatch: RegExpExecArray | null = scriptRegex.exec(cleaned);
  while (scriptMatch !== null) {
    const attrs = parseAttributes(scriptMatch[1] ?? "");
    const content = scriptMatch[2] ?? "";

    if (attrs.src) {
      const resolved = resolveUrl(attrs.src, baseUrl);
      if (resolved) {
        addUrl(resolved, sourceScripts);
      }
    } else if (content.trim() && inlineChars < MAX_INLINE_SCRIPT_CHARS) {
      const remaining = MAX_INLINE_SCRIPT_CHARS - inlineChars;
      const slice = content.slice(0, remaining);
      inlineParts.push(slice);
      inlineChars += slice.length;
    }

    scriptMatch = scriptRegex.exec(cleaned);
  }

  // Sin bloques <script> ni <style> evitamos confundir etiquetas dentro de
  // cadenas JavaScript o CSS con recursos reales de la página.
  const withoutScripts = cleaned.replace(
    /<script\b[^>]*>[\s\S]*?<\/script\s*>/gi,
    " ",
  );
  const inlineStyles = extractInlineStyles(withoutScripts);
  const markup = withoutScripts.replace(
    /<style\b[^>]*>[\s\S]*?<\/style\s*>/gi,
    " ",
  );

  const meta = extractMetaTags(markup);

  const linkRegex = /<link\b[^>]*>/gi;
  let linkMatch: RegExpExecArray | null = linkRegex.exec(markup);
  while (linkMatch !== null) {
    const attrs = parseAttributes(linkMatch[0]);
    const href = attrs.href;
    if (href && isResourceLink(attrs)) {
      const resolved = resolveUrl(href, baseUrl);
      if (resolved) {
        const rel = getLinkRelTokens(attrs);
        const isStylesheet = rel.includes("stylesheet");
        const isScriptPreload =
          rel.includes("modulepreload") ||
          (rel.includes("preload") && attrs.as?.toLowerCase() === "script");
        const isStylePreload =
          (rel.includes("preload") && attrs.as?.toLowerCase() === "style") ||
          hasAssetExtension(resolved, [".css"]);

        addUrl(resolved);
        if (isStylesheet || isStylePreload) {
          if (stylesheets.size < MAX_ASSETS_PER_KIND) {
            stylesheets.add(resolved);
          }
        } else if (isScriptPreload) {
          if (sourceScripts.size < MAX_ASSETS_PER_KIND) {
            sourceScripts.add(resolved);
          }
        }
      }
    }
    linkMatch = linkRegex.exec(markup);
  }

  const classes = extractClasses(markup);

  const resourceUrls = new Set<string>();
  const addResource = (url: string): void => {
    if (resourceUrls.size < MAX_RESOURCES) {
      resourceUrls.add(url);
    }
  };

  for (const url of extractResourceUrlsFromMarkup(markup, baseUrl)) {
    addResource(url);
  }
  for (const url of extractCssResourceUrls(inlineStyles, baseUrl)) {
    addResource(url);
  }
  for (const key of [
    "og:image",
    "og:image:url",
    "og:image:secure_url",
    "og:video",
    "twitter:image",
    "twitter:player",
  ]) {
    const value = meta[key];
    if (!value) {
      continue;
    }
    for (const token of value.split(/\s+/)) {
      const resolved = resolveUrl(token, baseUrl);
      if (resolved) {
        addResource(resolved);
      }
    }
  }

  return {
    meta,
    scripts: [...allUrls],
    resources: [...resourceUrls],
    stylesheets: [...stylesheets],
    sourceScripts: [...sourceScripts],
    inlineScripts: inlineParts.join("\n"),
    inlineStyles,
    classes,
  };
}
