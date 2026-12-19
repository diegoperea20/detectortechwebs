/**
 * Categorías canónicas usadas por las reglas, la API y la interfaz.
 * El orden de este array también define el orden de los grupos en los resultados.
 */
export const CATEGORIES = [
  "Web server",
  "Reverse proxy / CDN",
  "Lenguajes de programación",
  "Web frameworks",
  "JavaScript frameworks y librerías",
  "UI frameworks",
  "Font scripts",
  "CMS",
  "Analytics y marketing",
  "Hosting / PaaS",
] as const;

export type Category = (typeof CATEGORIES)[number];

/**
 * Patrones declarativos de una tecnología.
 *
 * Convención importante: si un patrón incluye un grupo de captura, el primer
 * grupo se interpreta como la versión de la tecnología. Para agrupar sin
 * capturar se deben usar grupos no capturantes `(?:...)`.
 */
export interface RulePatterns {
  /** Nombre de cabecera (en minúsculas) -> regex sobre su valor. */
  headers?: Record<string, string>;
  /** Regex sobre cada valor de `Set-Cookie`. */
  cookies?: string[];
  /** Regex sobre el HTML completo. */
  html?: string[];
  /** Regex sobre cada URL de `<script src>` o recurso de `<link href>`. */
  scripts?: string[];
  /** Regex sobre URLs de imágenes, iframes, medios y recursos referenciados en CSS. */
  resources?: string[];
  /** Regex sobre el CSS extraído inline o descargado de hojas de estilo. */
  css?: string[];
  /** Regex sobre cada token de `class` presente en el HTML. */
  classes?: string[];
  /** Nombre de meta tag (en minúsculas) -> regex sobre su contenido. */
  meta?: Record<string, string>;
  /** Regex sobre el contenido de los scripts inline y externos descargados. */
  js?: string[];
  /** Regex sobre la URL final del sitio. */
  url?: string[];
}

export interface Rule {
  name: string;
  category: Category;
  website?: string;
  icon?: string;
  /** Nombres de tecnologías que se deducen cuando esta es detectada. */
  implies?: string[];
  patterns: RulePatterns;
}

export interface DetectionInput {
  /** URL final, después de redirecciones. */
  url: string;
  /** Cabeceras de respuesta con claves en minúsculas. */
  headers: Record<string, string>;
  /** Valores completos de `Set-Cookie`. */
  cookies: string[];
  /** HTML de la página (puede estar truncado a 2 MB). */
  html: string;
  /** URLs de `<script src>` y recursos `<link href>` resueltas de forma absoluta. */
  scripts: string[];
  /** URLs de imágenes, iframes, medios y `url()`/`@import` de CSS. */
  resources?: string[];
  /** CSS inline y descargado de hojas de estilo externas (opcional). */
  css?: string;
  /** Tokens únicos de atributos `class` del HTML (opcional). */
  classes?: string[];
  /** Meta tags indexadas por `name`, `property` o `http-equiv`. */
  meta: Record<string, string>;
  /** Contenido concatenado de scripts inline y externos descargados. */
  js: string;
}

export interface DetectedTechnology {
  name: string;
  category: Category;
  /** 0-100. Cada patrón coincidente suma 50 puntos, con tope de 100. */
  confidence: number;
  version?: string;
  icon?: string;
  website?: string;
}
