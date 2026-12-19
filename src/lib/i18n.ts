import type { Category } from "@/lib/detector/types";

export const LOCALES = ["es", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export interface FeatureItem {
  title: string;
  description: string;
}

export interface StepItem {
  title: string;
  body: string;
}

export interface Messages {
  meta: {
    description: string;
    keywords: string[];
    openGraphTitle: string;
    twitterTitle: string;
  };
  header: {
    homeLabel: string;
    tagline: string;
  };
  footer: {
    tagline: string;
    disclaimer: string;
    createdBy: string;
    githubLabel: string;
  };
  themeToggle: {
    label: string;
    title: string;
  };
  hero: {
    badgeTemplate: string;
    titleLead: string;
    titleHighlight: string;
    titleTail: string;
    paragraph: string;
    bullets: string[];
    scope: {
      sample: string;
      scanning: string;
      detected: string;
      host: string;
    };
  };
  features: {
    heading: string;
    paragraph: string;
    signals: string[];
    items: FeatureItem[];
  };
  howItWorks: {
    heading: string;
    steps: StepItem[];
  };
  analyzer: {
    label: string;
    targetLabel: string;
    passiveLabel: string;
    placeholder: string;
    submit: string;
    loading: string;
    tryLabel: string;
    fallbackError: string;
    emptyUrl: string;
    invalidResponse: string;
    requestTimeout: string;
    networkError: string;
    unknownTitle: string;
    errorTitles: Record<string, string>;
    errorMessages: Record<string, string>;
    errorHints: Record<string, string>;
  };
  results: {
    finalUrl: string;
    requestedUrl: string;
    copied: string;
    copyJson: string;
    technologiesLabel: string;
    categoriesLabel: string;
    httpStatusLabel: string;
    emptyTitle: string;
    emptyBody: string;
    statusRedirect: string;
    statusError: string;
  };
  technology: {
    confidence: string;
    website: string;
    high: string;
    medium: string;
    low: string;
  };
  categoryLabels: Record<Category, string>;
}

const es: Messages = {
  meta: {
    description:
      "detectortechwebs escanea cualquier URL y revela su servidor, CDN, lenguajes, frameworks, CMS, analytics y hosting a partir de señales públicas, sin ejecutar JavaScript.",
    keywords: [
      "detectortechwebs",
      "detector de tecnologías",
      "tecnologías web",
      "stack de un sitio web",
      "Wappalyzer",
      "BuiltWith",
      "analizar página web",
      "frameworks",
      "CMS",
      "CDN",
    ],
    openGraphTitle: "detectortechwebs — Escáner de tecnologías web",
    twitterTitle: "detectortechwebs — Escáner de tecnologías web",
  },
  header: {
    homeLabel: "detectortechwebs, ir al inicio",
    tagline: "Escáner de tecnologías",
  },
  footer: {
    tagline: "· Escáner pasivo de tecnologías",
    disclaimer:
      "Los resultados son estimaciones basadas en cabeceras, HTML y recursos públicos.",
    createdBy: "Creado por",
    githubLabel: "Ver perfil de GitHub",
  },
  themeToggle: {
    label: "Cambiar entre tema claro y oscuro",
    title: "Cambiar tema",
  },
  hero: {
    badgeTemplate: "{count} tecnologías detectables · 10 categorías",
    titleLead: "Cada web tiene un stack.",
    titleHighlight: "Lo leemos.",
    titleTail: "",
    paragraph:
      "Pega una URL y obtén en segundos su servidor, CDN, frameworks, CMS, analytics y hosting. Sin registro y sin ejecutar una sola línea del JavaScript del sitio.",
    bullets: [
      "Sin registro",
      "Solo señales públicas",
      "Protección SSRF",
      "Caché de 1 hora",
    ],
    scope: {
      sample: "escaneo de muestra",
      scanning: "escaneando",
      detected: "detectado",
      host: "acme.dev",
    },
  },
  features: {
    heading: "Lo que lee el escáner",
    paragraph:
      "Cruzamos cabeceras, HTML, hojas de estilo, scripts externos y recursos públicos para separar las señales reales del ruido. Estas son las fuentes que inspeccionamos:",
    signals: [
      "Cabeceras HTTP",
      "Cookies",
      "Meta tags",
      "HTML",
      "Scripts",
      "Hojas de estilo",
      "Clases",
      "Imágenes",
      "Iframes",
      "Medios",
      "url() de CSS",
      "Cabecera Link",
    ],
    items: [
      {
        title: "10 categorías",
        description:
          "Servidor web, CDN, lenguajes, frameworks, librerías JS, interfaces, fuentes, CMS, analytics y hosting.",
      },
      {
        title: "Protección SSRF",
        description:
          "Resolución DNS y validación de IP en cada salto. Solo sitios públicos y puertos 80/443.",
      },
      {
        title: "Resultados con contexto",
        description:
          "Versión cuando existe, nivel de confianza y un JSON listo para copiar.",
      },
    ],
  },
  howItWorks: {
    heading: "De la URL al stack, en tres pasos",
    steps: [
      {
        title: "Pega la URL",
        body: "Escribe un dominio o una URL completa. Si falta el protocolo se usa https:// y el fragmento se ignora.",
      },
      {
        title: "Escaneamos las señales",
        body: "Una petición con timeout de 8 s y 2 MB de HTML, hasta 5 redirecciones seguras y descargas acotadas de CSS y JS. Sin ejecutar JavaScript.",
      },
      {
        title: "Lee el resultado",
        body: "Tecnologías agrupadas por categoría y ordenadas por confianza. Copia todo el stack como JSON.",
      },
    ],
  },
  analyzer: {
    label: "URL del sitio web a escanear",
    targetLabel: "URL objetivo",
    passiveLabel: "escaneo pasivo",
    placeholder: "https://ejemplo.com",
    submit: "Escanear",
    loading: "Escaneando…",
    tryLabel: "Prueba con",
    fallbackError:
      "No se pudo completar el análisis. Inténtalo de nuevo en unos segundos.",
    emptyUrl: "Escribe una URL para analizar.",
    invalidResponse: "La respuesta del servidor no tiene el formato esperado.",
    requestTimeout: "La petición tardó demasiado en completarse.",
    networkError:
      "No se pudo conectar con el servidor de análisis. Revisa tu conexión e inténtalo de nuevo.",
    unknownTitle: "No se pudo analizar la URL",
    errorTitles: {
      INVALID_URL: "URL no válida",
      INVALID_BODY: "Petición no válida",
      BLOCKED_HOST: "Host no permitido",
      BLOCKED_IP: "IP no permitida",
      BLOCKED_PORT: "Puerto no permitido",
      BLOCKED_CREDENTIALS: "URL con credenciales",
      UNSUPPORTED_PROTOCOL: "Protocolo no permitido",
      DNS_LOOKUP_FAILED: "No se pudo resolver el dominio",
      TIMEOUT: "Tiempo de espera agotado",
      SITE_BLOCKED: "El sitio bloqueó la petición",
      RATE_LIMITED: "Demasiadas peticiones",
      TOO_MANY_REDIRECTS: "Demasiadas redirecciones",
      FETCH_FAILED: "No se pudo conectar con el sitio",
      NETWORK: "Sin conexión con el servidor",
    },
    errorMessages: {
      INVALID_URL:
        "Escribe un dominio o una URL completa, por ejemplo https://vercel.com.",
      INVALID_BODY: "El cuerpo de la petición no es válido.",
      BLOCKED_HOST: "Por seguridad solo se permiten sitios públicos.",
      BLOCKED_IP: "El dominio resuelve a una IP privada o reservada.",
      BLOCKED_PORT: "Por seguridad solo se permiten los puertos 80 y 443.",
      BLOCKED_CREDENTIALS: "No se permiten URLs con usuario o contraseña.",
      UNSUPPORTED_PROTOCOL: "Solo se permiten URLs http y https.",
      DNS_LOOKUP_FAILED: "No se pudo resolver el dominio.",
      TIMEOUT: "El sitio tardó más de 8 segundos en responder.",
      SITE_BLOCKED:
        "El sitio devolvió una respuesta de bloqueo. Puede estar protegiéndose frente a bots.",
      RATE_LIMITED:
        "Demasiadas peticiones. Espera un minuto antes de volver a intentarlo.",
      TOO_MANY_REDIRECTS: "La URL encadena más de 5 redirecciones.",
      FETCH_FAILED:
        "No se pudo conectar con el sitio. Comprueba la URL e inténtalo de nuevo.",
      NETWORK:
        "No se pudo conectar con el servidor de análisis. Revisa tu conexión e inténtalo de nuevo.",
    },
    errorHints: {
      SITE_BLOCKED:
        "El sitio protege su contenido frente a peticiones automatizadas. Prueba con otra URL o inténtalo más tarde.",
      RATE_LIMITED:
        "El límite es de 20 análisis por minuto. Espera un poco antes de reintentar.",
      TIMEOUT:
        "El servidor del sitio no respondió en el tiempo máximo de 8 segundos.",
      BLOCKED_HOST:
        "Por seguridad solo se permiten sitios públicos en los puertos 80 y 443.",
      BLOCKED_IP:
        "Por seguridad solo se permiten sitios públicos en los puertos 80 y 443.",
      BLOCKED_PORT:
        "Por seguridad solo se permiten sitios públicos en los puertos 80 y 443.",
      BLOCKED_CREDENTIALS:
        "Por seguridad solo se permiten sitios públicos en los puertos 80 y 443.",
      INVALID_URL:
        "Escribe un dominio o una URL completa, por ejemplo https://vercel.com.",
      DNS_LOOKUP_FAILED:
        "Comprueba que el dominio esté bien escrito y que exista.",
      TOO_MANY_REDIRECTS: "La URL encadena más de 5 redirecciones.",
    },
  },
  results: {
    finalUrl: "URL final analizada",
    requestedUrl: "URL solicitada",
    copied: "Copiado",
    copyJson: "Copiar JSON",
    technologiesLabel: "Tecnologías",
    categoriesLabel: "Categorías",
    httpStatusLabel: "Estado HTTP",
    emptyTitle: "No se detectaron tecnologías",
    emptyBody:
      "Es posible que el sitio sea una SPA renderizada solo en el cliente, que bloquee bots o que no exponga firmas conocidas en el HTML y las cabeceras analizadas.",
    statusRedirect: "Redirección",
    statusError: "Error",
  },
  technology: {
    confidence: "Confianza",
    website: "Sitio web",
    high: "Alta",
    medium: "Media",
    low: "Baja",
  },
  categoryLabels: {
    "Web server": "Web server",
    "Reverse proxy / CDN": "Reverse proxy / CDN",
    "Lenguajes de programación": "Lenguajes de programación",
    "Web frameworks": "Web frameworks",
    "JavaScript frameworks y librerías": "JavaScript frameworks y librerías",
    "UI frameworks": "UI frameworks",
    "Font scripts": "Font scripts",
    CMS: "CMS",
    "Analytics y marketing": "Analytics y marketing",
    "Hosting / PaaS": "Hosting / PaaS",
  },
};

const en: Messages = {
  meta: {
    description:
      "detectortechwebs scans any URL and reveals its server, CDN, languages, frameworks, CMS, analytics and hosting from public signals, without executing JavaScript.",
    keywords: [
      "detectortechwebs",
      "technology detector",
      "web technologies",
      "website stack",
      "Wappalyzer",
      "BuiltWith",
      "analyze website",
      "frameworks",
      "CMS",
      "CDN",
    ],
    openGraphTitle: "detectortechwebs — Web technology scanner",
    twitterTitle: "detectortechwebs — Web technology scanner",
  },
  header: {
    homeLabel: "detectortechwebs, go to home",
    tagline: "Technology scanner",
  },
  footer: {
    tagline: "· Passive technology scanner",
    disclaimer:
      "Results are estimates based on public headers, HTML and resources.",
    createdBy: "Created by",
    githubLabel: "View GitHub profile",
  },
  themeToggle: {
    label: "Toggle between light and dark theme",
    title: "Change theme",
  },
  hero: {
    badgeTemplate: "{count} detectable technologies · 10 categories",
    titleLead: "Every site has a stack.",
    titleHighlight: "We read it.",
    titleTail: "",
    paragraph:
      "Paste a URL and get its server, CDN, frameworks, CMS, analytics and hosting in seconds. No sign-up and no JavaScript execution on the site.",
    bullets: [
      "No sign-up",
      "Public signals only",
      "SSRF protection",
      "1-hour cache",
    ],
    scope: {
      sample: "sample scan",
      scanning: "scanning",
      detected: "detected",
      host: "acme.dev",
    },
  },
  features: {
    heading: "What the scanner reads",
    paragraph:
      "We cross-check headers, HTML, stylesheets, external scripts and public resources to separate real signals from noise. These are the sources we inspect:",
    signals: [
      "HTTP headers",
      "Cookies",
      "Meta tags",
      "HTML",
      "Scripts",
      "Stylesheets",
      "Classes",
      "Images",
      "Iframes",
      "Media",
      "CSS url()",
      "Link header",
    ],
    items: [
      {
        title: "10 categories",
        description:
          "Web server, CDN, languages, frameworks, JS libraries, interfaces, fonts, CMS, analytics and hosting.",
      },
      {
        title: "SSRF protection",
        description:
          "DNS resolution and IP validation at every hop. Public sites only, ports 80/443.",
      },
      {
        title: "Results with context",
        description:
          "Version when available, confidence level and JSON ready to copy.",
      },
    ],
  },
  howItWorks: {
    heading: "From URL to stack, in three steps",
    steps: [
      {
        title: "Paste the URL",
        body: "Type a domain or a full URL. If the protocol is missing, https:// is used and the fragment is ignored.",
      },
      {
        title: "We scan the signals",
        body: "One request with an 8-second timeout and a 2 MB HTML limit, up to 5 safe redirects, and bounded CSS/JS downloads. No JavaScript execution.",
      },
      {
        title: "Read the result",
        body: "Technologies grouped by category and sorted by confidence. Copy the whole stack as JSON.",
      },
    ],
  },
  analyzer: {
    label: "Website URL to scan",
    targetLabel: "Target URL",
    passiveLabel: "passive scan",
    placeholder: "https://example.com",
    submit: "Scan",
    loading: "Scanning…",
    tryLabel: "Try",
    fallbackError:
      "The analysis could not be completed. Please try again in a few seconds.",
    emptyUrl: "Enter a URL to analyze.",
    invalidResponse: "The server response does not have the expected format.",
    requestTimeout: "The request took too long to complete.",
    networkError:
      "Could not connect to the analysis server. Check your connection and try again.",
    unknownTitle: "Could not analyze the URL",
    errorTitles: {
      INVALID_URL: "Invalid URL",
      INVALID_BODY: "Invalid request",
      BLOCKED_HOST: "Host not allowed",
      BLOCKED_IP: "IP not allowed",
      BLOCKED_PORT: "Port not allowed",
      BLOCKED_CREDENTIALS: "URL with credentials",
      UNSUPPORTED_PROTOCOL: "Protocol not allowed",
      DNS_LOOKUP_FAILED: "Could not resolve the domain",
      TIMEOUT: "Request timed out",
      SITE_BLOCKED: "The site blocked the request",
      RATE_LIMITED: "Too many requests",
      TOO_MANY_REDIRECTS: "Too many redirects",
      FETCH_FAILED: "Could not connect to the site",
      NETWORK: "No connection to the server",
    },
    errorMessages: {
      INVALID_URL:
        "Enter a domain or a full URL, for example https://vercel.com.",
      INVALID_BODY: "The request body is not valid.",
      BLOCKED_HOST: "For security reasons, only public sites are allowed.",
      BLOCKED_IP: "The domain resolves to a private or reserved IP address.",
      BLOCKED_PORT:
        "For security reasons, only ports 80 and 443 are allowed.",
      BLOCKED_CREDENTIALS:
        "URLs with a username or password are not allowed.",
      UNSUPPORTED_PROTOCOL: "Only http and https URLs are allowed.",
      DNS_LOOKUP_FAILED: "The domain could not be resolved.",
      TIMEOUT: "The site took more than 8 seconds to respond.",
      SITE_BLOCKED:
        "The site returned a blocking response. It may be protecting itself against bots.",
      RATE_LIMITED:
        "Too many requests. Wait a minute before trying again.",
      TOO_MANY_REDIRECTS: "The URL chains more than 5 redirects.",
      FETCH_FAILED:
        "Could not connect to the site. Check the URL and try again.",
      NETWORK:
        "Could not connect to the analysis server. Check your connection and try again.",
    },
    errorHints: {
      SITE_BLOCKED:
        "The site protects its content against automated requests. Try another URL or come back later.",
      RATE_LIMITED:
        "The limit is 20 analyses per minute. Wait a bit before retrying.",
      TIMEOUT:
        "The site's server did not respond within the 8-second limit.",
      BLOCKED_HOST:
        "For security, only public sites on ports 80 and 443 are allowed.",
      BLOCKED_IP:
        "For security, only public sites on ports 80 and 443 are allowed.",
      BLOCKED_PORT:
        "For security, only public sites on ports 80 and 443 are allowed.",
      BLOCKED_CREDENTIALS:
        "For security, only public sites on ports 80 and 443 are allowed.",
      INVALID_URL:
        "Enter a domain or a full URL, for example https://vercel.com.",
      DNS_LOOKUP_FAILED:
        "Check that the domain is spelled correctly and exists.",
      TOO_MANY_REDIRECTS: "The URL chains more than 5 redirects.",
    },
  },
  results: {
    finalUrl: "Final URL analyzed",
    requestedUrl: "Requested URL",
    copied: "Copied",
    copyJson: "Copy JSON",
    technologiesLabel: "Technologies",
    categoriesLabel: "Categories",
    httpStatusLabel: "HTTP status",
    emptyTitle: "No technologies detected",
    emptyBody:
      "The site may be a client-rendered SPA, it may block bots, or it may not expose known signatures in the analyzed HTML and headers.",
    statusRedirect: "Redirect",
    statusError: "Error",
  },
  technology: {
    confidence: "Confidence",
    website: "Website",
    high: "High",
    medium: "Medium",
    low: "Low",
  },
  categoryLabels: {
    "Web server": "Web server",
    "Reverse proxy / CDN": "Reverse proxy / CDN",
    "Lenguajes de programación": "Programming languages",
    "Web frameworks": "Web frameworks",
    "JavaScript frameworks y librerías": "JavaScript frameworks & libraries",
    "UI frameworks": "UI frameworks",
    "Font scripts": "Font scripts",
    CMS: "CMS",
    "Analytics y marketing": "Analytics & marketing",
    "Hosting / PaaS": "Hosting / PaaS",
  },
};

const dictionaries: Record<Locale, Messages> = { es, en };

/**
 * Elige el idioma a partir de la cabecera `Accept-Language`.
 * - Español (`es`, `es-*`) → español.
 * - Cualquier otro idioma, incluido inglés → inglés.
 */
export function detectLocaleFromAcceptLanguage(
  acceptLanguage: string | null | undefined,
): Locale {
  const primary = acceptLanguage?.split(",")[0]?.trim().toLowerCase() ?? "";
  return primary === "es" || primary.startsWith("es-") ? "es" : DEFAULT_LOCALE;
}

export function getDictionary(locale: Locale): Messages {
  return dictionaries[locale];
}
