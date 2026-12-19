import type { Rule } from "./types";

/**
 * Atajo para escribir regex legibles sin escapar cada barra invertida.
 * No usar interpolaciones `${...}` dentro de estos templates.
 */
const r = String.raw;

/**
 * Base de firmas declarativas.
 *
 * - `headers` se evalúa contra el valor de la cabecera (clave en minúsculas).
 * - `cookies` se evalúa contra cada valor completo de `Set-Cookie`.
 * - `html` se evalúa contra el HTML completo.
 * - `scripts` se evalúa contra cada URL de `<script src>` y `<link href>`.
 * - `resources` se evalúa contra URLs de imágenes, iframes, medios y CSS.
 * - `css` se evalúa contra el CSS inline y las hojas de estilo descargadas.
 * - `classes` se evalúa token a token contra los atributos `class` del HTML.
 * - `meta` se evalúa contra el contenido de la meta tag indicada.
 * - `js` se evalúa contra scripts inline y externos descargados.
 * - `url` se evalúa contra la URL final.
 *
 * El primer grupo de captura de un patrón se usa como versión.
 */
export const RULES: Rule[] = [
  // ─────────────────────────────────────────────────────────────
  // Web server
  // ─────────────────────────────────────────────────────────────
  {
    name: "nginx",
    category: "Web server",
    website: "https://nginx.org",
    patterns: {
      headers: { server: r`nginx(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "Apache HTTP Server",
    category: "Web server",
    website: "https://httpd.apache.org",
    patterns: {
      headers: { server: r`Apache(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "Microsoft IIS",
    category: "Web server",
    website: "https://www.iis.net",
    patterns: {
      headers: { server: r`Microsoft-IIS/(\d+(?:\.\d+)*)` },
    },
  },
  {
    name: "LiteSpeed",
    category: "Web server",
    website: "https://www.litespeedtech.com",
    patterns: {
      headers: { server: r`LiteSpeed(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "Caddy",
    category: "Web server",
    website: "https://caddyserver.com",
    patterns: {
      headers: { server: r`Caddy(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "OpenResty",
    category: "Web server",
    website: "https://openresty.org",
    patterns: {
      headers: { server: r`openresty(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "Apache Tomcat",
    category: "Web server",
    website: "https://tomcat.apache.org",
    patterns: {
      headers: { server: r`Tomcat(?:/(\d+(?:\.\d+)*))?|Apache-Coyote` },
    },
  },
  {
    name: "Jetty",
    category: "Web server",
    website: "https://eclipse.dev/jetty/",
    patterns: {
      headers: { server: r`Jetty(?:\((\d+(?:\.\d+)*)\))?` },
    },
  },
  {
    name: "Kestrel",
    category: "Web server",
    website: "https://learn.microsoft.com/aspnet/core/fundamentals/servers/kestrel",
    patterns: {
      headers: { server: r`Kestrel` },
    },
  },
  {
    name: "Gunicorn",
    category: "Web server",
    website: "https://gunicorn.org",
    patterns: {
      headers: { server: r`gunicorn(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "uWSGI",
    category: "Web server",
    website: "https://uwsgi-docs.readthedocs.io",
    patterns: {
      headers: { server: r`uWSGI(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "Phusion Passenger",
    category: "Web server",
    website: "https://www.phusionpassenger.com",
    patterns: {
      headers: { server: r`Phusion Passenger(?:/(\d+(?:\.\d+)*))?` },
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Reverse proxy / CDN
  // ─────────────────────────────────────────────────────────────
  {
    name: "Cloudflare",
    category: "Reverse proxy / CDN",
    website: "https://www.cloudflare.com",
    patterns: {
      headers: { "cf-ray": ".*", server: r`cloudflare` },
      cookies: [r`__cf_bm`, r`cf_clearance`],
    },
  },
  {
    name: "Fastly",
    category: "Reverse proxy / CDN",
    website: "https://www.fastly.com",
    patterns: {
      headers: {
        "x-fastly-request-id": ".*",
        "x-served-by": r`cache-`,
        via: r`.*fastly`,
      },
      resources: [r`fastly\.net|fastlylb\.net`],
      cookies: [r`fastly`],
    },
  },
  {
    name: "Akamai",
    category: "Reverse proxy / CDN",
    website: "https://www.akamai.com",
    patterns: {
      headers: {
        "x-akamai-transformed": ".*",
        "x-akamai-request-id": ".*",
        server: r`AkamaiGHost`,
      },
      resources: [r`akamaized\.net|akamaihd\.net|akamaiedge\.net`],
      cookies: [r`ak_bmsc`, r`bm_sv`],
    },
  },
  {
    name: "Amazon CloudFront",
    category: "Reverse proxy / CDN",
    website: "https://aws.amazon.com/cloudfront/",
    patterns: {
      headers: {
        "x-amz-cf-id": ".*",
        "x-amz-cf-pop": ".*",
        via: r`.*cloudfront`,
      },
      resources: [r`\.cloudfront\.net`],
    },
  },
  {
    name: "Varnish",
    category: "Reverse proxy / CDN",
    website: "https://varnish-cache.org",
    patterns: {
      headers: { "x-varnish": ".*", via: r`.*varnish` },
    },
  },
  {
    name: "Sucuri",
    category: "Reverse proxy / CDN",
    website: "https://sucuri.net",
    patterns: {
      headers: { "x-sucuri-id": ".*", server: r`Sucuri` },
      cookies: [r`sucuri_cloudproxy`],
    },
  },
  {
    name: "Imperva",
    category: "Reverse proxy / CDN",
    website: "https://www.imperva.com",
    patterns: {
      headers: { "x-iinfo": ".*", "x-cdn": r`Imperva` },
      cookies: [r`incap_ses`, r`visid_incap`],
    },
  },
  {
    name: "Bunny CDN",
    category: "Reverse proxy / CDN",
    website: "https://bunny.net",
    patterns: {
      headers: { server: r`BunnyCDN` },
      url: [r`bunnycdn`],
      resources: [r`b-cdn\.net|bunnycdn\.com`],
    },
  },
  {
    name: "StackPath",
    category: "Reverse proxy / CDN",
    website: "https://www.stackpath.com",
    patterns: {
      headers: { "x-stackpath": ".*", server: r`StackPath` },
    },
  },
  {
    name: "KeyCDN",
    category: "Reverse proxy / CDN",
    website: "https://www.keycdn.com",
    patterns: {
      headers: { server: r`keycdn`, "x-cdn": r`KeyCDN` },
    },
  },
  {
    name: "Azure Front Door",
    category: "Reverse proxy / CDN",
    website: "https://azure.microsoft.com/products/frontdoor",
    patterns: {
      headers: { "x-azure-ref": ".*", "x-msedge-ref": ".*" },
    },
  },
  {
    name: "Envoy",
    category: "Reverse proxy / CDN",
    website: "https://www.envoyproxy.io",
    patterns: {
      headers: { server: r`envoy` },
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Lenguajes de programación
  // ─────────────────────────────────────────────────────────────
  {
    name: "PHP",
    category: "Lenguajes de programación",
    website: "https://www.php.net",
    patterns: {
      headers: {
        "x-powered-by": r`PHP(?:/(\d+(?:\.\d+)*))?`,
        server: r`PHP(?:/(\d+(?:\.\d+)*))?`,
      },
      cookies: [r`PHPSESSID`],
      html: [r`\.php(?:["'?]|$)`],
      scripts: [r`\.php(?:["'?]|$)`],
    },
  },
  {
    name: "Node.js",
    category: "Lenguajes de programación",
    website: "https://nodejs.org",
    patterns: {
      headers: {
        "x-powered-by": r`(?:Express|Node\.js)`,
        server: r`Node\.js`,
      },
      html: [r`__NEXT_DATA__|__NUXT__|__sveltekit`],
      js: [r`process\.env`],
    },
  },
  {
    name: "Python",
    category: "Lenguajes de programación",
    website: "https://www.python.org",
    patterns: {
      headers: {
        server: r`(?:gunicorn|uvicorn|Werkzeug|Python)(?:/(\d+(?:\.\d+)*))?`,
        "x-powered-by": r`(?:Flask|Django|Python)(?:/(\d+(?:\.\d+)*))?`,
      },
      cookies: [r`csrftoken`],
    },
  },
  {
    name: "Ruby",
    category: "Lenguajes de programación",
    website: "https://www.ruby-lang.org",
    patterns: {
      headers: {
        server: r`(?:WEBrick|Phusion Passenger)(?:/(\d+(?:\.\d+)*))?`,
        "x-powered-by": r`(?:Phusion Passenger|Ruby)(?:/(\d+(?:\.\d+)*))?`,
      },
      cookies: [r`_rails_session`],
    },
  },
  {
    name: "Java",
    category: "Lenguajes de programación",
    website: "https://www.java.com",
    patterns: {
      headers: {
        "x-powered-by": r`(?:Servlet|JSP|Java)(?:/(\d+(?:\.\d+)*))?`,
        server: r`(?:Apache-Coyote|Jetty|Tomcat)(?:/(\d+(?:\.\d+)*))?`,
      },
      cookies: [r`JSESSIONID`],
    },
  },
  {
    name: "ASP.NET",
    category: "Lenguajes de programación",
    website: "https://dotnet.microsoft.com/apps/aspnet",
    patterns: {
      headers: {
        "x-aspnet-version": r`(\d+(?:\.\d+)*)`,
        "x-powered-by": r`ASP\.NET(?:/(\d+(?:\.\d+)*))?`,
      },
      cookies: [r`ASP\.NET_SessionId`],
      html: [r`__VIEWSTATE`],
    },
  },
  {
    name: "Go",
    category: "Lenguajes de programación",
    website: "https://go.dev",
    patterns: {
      headers: {
        server: r`Go(?:/(\d+(?:\.\d+)*))?`,
        "x-powered-by": r`Go(?:/(\d+(?:\.\d+)*))?`,
      },
    },
  },
  {
    name: "Elixir",
    category: "Lenguajes de programación",
    website: "https://elixir-lang.org",
    patterns: {
      headers: { server: r`Cowboy`, "x-powered-by": r`Phoenix` },
      html: [r`data-phx-`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Web frameworks
  // ─────────────────────────────────────────────────────────────
  {
    name: "Express",
    category: "Web frameworks",
    website: "https://expressjs.com",
    implies: ["Node.js"],
    patterns: {
      headers: { "x-powered-by": r`Express` },
    },
  },
  {
    name: "Laravel",
    category: "Web frameworks",
    website: "https://laravel.com",
    implies: ["PHP"],
    patterns: {
      cookies: [r`laravel_session`, r`XSRF-TOKEN`],
      html: [r`laravel`],
    },
  },
  {
    name: "Django",
    category: "Web frameworks",
    website: "https://www.djangoproject.com",
    implies: ["Python"],
    patterns: {
      cookies: [r`csrftoken`, r`django_language`],
      html: [r`csrfmiddlewaretoken`, r`django`],
    },
  },
  {
    name: "Ruby on Rails",
    category: "Web frameworks",
    website: "https://rubyonrails.org",
    implies: ["Ruby"],
    patterns: {
      headers: {
        "x-powered-by": r`Phusion Passenger`,
        server: r`WEBrick`,
      },
      cookies: [r`_rails_session`],
      html: [r`csrf-param["'][^>]*authenticity_token`],
    },
  },
  {
    name: "Next.js",
    category: "Web frameworks",
    website: "https://nextjs.org",
    implies: ["React", "Node.js"],
    patterns: {
      headers: {
        "x-powered-by": r`Next\.js`,
        "x-nextjs-cache": ".*",
        "x-nextjs-prerender": ".*",
      },
      html: [r`__NEXT_DATA__|id="__next"|/_next/`],
      scripts: [r`/_next/`],
    },
  },
  {
    name: "Nuxt",
    category: "Web frameworks",
    website: "https://nuxt.com",
    implies: ["Vue.js", "Node.js"],
    patterns: {
      html: [r`__NUXT__|/_nuxt/|data-n-head`],
      scripts: [r`/_nuxt/`],
    },
  },
  {
    name: "SvelteKit",
    category: "Web frameworks",
    website: "https://kit.svelte.dev",
    implies: ["Svelte", "Node.js"],
    patterns: {
      html: [r`__sveltekit|data-sveltekit`],
      scripts: [r`/_app/immutable/`],
    },
  },
  {
    name: "Remix",
    category: "Web frameworks",
    website: "https://remix.run",
    implies: ["React", "Node.js"],
    patterns: {
      html: [r`__remixContext|__remix`],
    },
  },
  {
    name: "Astro",
    category: "Web frameworks",
    website: "https://astro.build",
    patterns: {
      html: [
        r`data-astro-cid-|astro-island|data-astro-transition|data-astro-reload`,
      ],
      scripts: [r`/_astro/`, r`astro-island`],
      css: [r`\[data-astro-cid-`],
      meta: { generator: r`Astro(?:\s+v?(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "Gatsby",
    category: "Web frameworks",
    website: "https://www.gatsbyjs.com",
    implies: ["React"],
    patterns: {
      html: [r`___gatsby|gatsby`],
      scripts: [r`/page-data/`],
    },
  },
  {
    name: "Spring",
    category: "Web frameworks",
    website: "https://spring.io",
    implies: ["Java"],
    patterns: {
      headers: { "x-application-context": ".*" },
      html: [r`org\.springframework`],
    },
  },
  {
    name: "Flask",
    category: "Web frameworks",
    website: "https://flask.palletsprojects.com",
    implies: ["Python"],
    patterns: {
      headers: {
        server: r`Werkzeug(?:/(\d+(?:\.\d+)*))?`,
        "x-powered-by": r`Flask(?:/(\d+(?:\.\d+)*))?`,
      },
    },
  },
  {
    name: "Symfony",
    category: "Web frameworks",
    website: "https://symfony.com",
    implies: ["PHP"],
    patterns: {
      cookies: [r`symfony`, r`sf_redirect`],
      html: [r`symfony`],
    },
  },
  {
    name: "CodeIgniter",
    category: "Web frameworks",
    website: "https://codeigniter.com",
    implies: ["PHP"],
    patterns: {
      cookies: [r`ci_session`],
      html: [r`codeigniter`],
    },
  },
  {
    name: "Phoenix",
    category: "Web frameworks",
    website: "https://www.phoenixframework.org",
    implies: ["Elixir"],
    patterns: {
      headers: { "x-powered-by": r`Phoenix` },
      html: [r`data-phx-`],
    },
  },
  {
    name: "FastAPI",
    category: "Web frameworks",
    website: "https://fastapi.tiangolo.com",
    implies: ["Python"],
    patterns: {
      headers: { server: r`uvicorn`, "x-powered-by": r`FastAPI` },
    },
  },
  {
    name: "ASP.NET Core",
    category: "Web frameworks",
    website: "https://dotnet.microsoft.com/apps/aspnet",
    implies: ["ASP.NET"],
    patterns: {
      headers: {
        server: r`Kestrel`,
        "x-powered-by": r`ASP\.NET Core`,
      },
    },
  },

  // ─────────────────────────────────────────────────────────────
  // JavaScript frameworks y librerías
  // ─────────────────────────────────────────────────────────────
  {
    name: "React",
    category: "JavaScript frameworks y librerías",
    website: "https://react.dev",
    patterns: {
      scripts: [
        r`react(?:-dom)?(?:@|/)(\d+(?:\.\d+)*)`,
        r`react(?:-dom)?(?:\.production)?(?:\.development)?(?:\.min)?\.js`,
        r`/_next/static/chunks/`,
      ],
      html: [r`data-reactroot|__REACT_DEVTOOLS_GLOBAL_HOOK__`],
      js: [r`React\.createElement|ReactDOM|react\.production\.min\.js`],
    },
  },
  {
    name: "Vue.js",
    category: "JavaScript frameworks y librerías",
    website: "https://vuejs.org",
    patterns: {
      scripts: [
        r`vue(?:@|/)(\d+(?:\.\d+)*)`,
        r`vue(?:\.runtime)?(?:\.global)?(?:\.prod)?(?:\.min)?\.js`,
        r`/_nuxt/`,
      ],
      html: [r`data-v-[a-f0-9]{8}|__VUE__|data-vue-meta`],
      js: [r`Vue\.createApp|new Vue|__VUE_OPTIONS_API__`],
    },
  },
  {
    name: "Angular",
    category: "JavaScript frameworks y librerías",
    website: "https://angular.dev",
    patterns: {
      html: [r`ng-version="(\d+(?:\.\d+)*)"|ng-app|_nghost`],
      scripts: [r`angular(?:\.min)?\.js|@angular/core`],
      js: [r`angular\.module`],
    },
  },
  {
    name: "Svelte",
    category: "JavaScript frameworks y librerías",
    website: "https://svelte.dev",
    patterns: {
      scripts: [r`svelte`, r`/_app/immutable/`],
      html: [r`svelte-`],
      js: [r`__svelte`],
    },
  },
  {
    name: "jQuery",
    category: "JavaScript frameworks y librerías",
    website: "https://jquery.com",
    patterns: {
      scripts: [
        r`jquery[.-]?(\d+(?:\.\d+)*)(?:\.min)?\.js`,
        r`jquery(?:\.min)?\.js`,
      ],
      js: [r`jQuery|\$\(document\)`],
    },
  },
  {
    name: "Alpine.js",
    category: "JavaScript frameworks y librerías",
    website: "https://alpinejs.dev",
    patterns: {
      scripts: [r`alpinejs`, r`alpine(?:@|/)(\d+(?:\.\d+)*)`],
      html: [r`x-data|x-init`],
      js: [r`Alpine\.(?:data|store|start|init|magic|effect|bind|release)`],
    },
  },
  {
    name: "Ember.js",
    category: "JavaScript frameworks y librerías",
    website: "https://emberjs.com",
    patterns: {
      scripts: [r`ember(?:\.min)?\.js`, r`ember-source`],
      html: [r`ember-view`],
      js: [r`Ember\.`],
    },
  },
  {
    name: "Backbone.js",
    category: "JavaScript frameworks y librerías",
    website: "https://backbonejs.org",
    patterns: {
      scripts: [r`backbone(?:\.min)?\.js`],
      js: [r`Backbone\.`],
    },
  },
  {
    name: "Preact",
    category: "JavaScript frameworks y librerías",
    website: "https://preactjs.com",
    patterns: {
      scripts: [r`preact`],
      html: [r`data-preact`],
      js: [r`preact`],
    },
  },
  {
    name: "SolidJS",
    category: "JavaScript frameworks y librerías",
    website: "https://www.solidjs.com",
    patterns: {
      scripts: [r`solid-js`, r`solid(?:\.min)?\.js`],
      html: [r`data-solid`],
      js: [r`createSignal`],
    },
  },
  {
    name: "htmx",
    category: "JavaScript frameworks y librerías",
    website: "https://htmx.org",
    patterns: {
      scripts: [r`htmx(?:\.min)?\.js`, r`htmx@(\d+(?:\.\d+)*)`],
      html: [r`hx-get|hx-post|hx-trigger`],
    },
  },
  {
    name: "Stimulus",
    category: "JavaScript frameworks y librerías",
    website: "https://stimulus.hotwired.dev",
    patterns: {
      scripts: [r`stimulus`],
      html: [r`data-controller=`],
    },
  },
  {
    name: "Three.js",
    category: "JavaScript frameworks y librerías",
    website: "https://threejs.org",
    patterns: {
      scripts: [r`three(?:\.min)?\.js`, r`three@(\d+(?:\.\d+)*)`],
      js: [
        r`THREE\.(?:Scene|WebGLRenderer|Vector3|Mesh|PerspectiveCamera|OrthographicCamera|BufferGeometry|ShaderMaterial|Group|Raycaster)`,
      ],
    },
  },
  {
    name: "GSAP",
    category: "JavaScript frameworks y librerías",
    website: "https://gsap.com",
    patterns: {
      scripts: [r`gsap(?:\.min)?\.js`, r`gsap@(\d+(?:\.\d+)*)`],
      js: [r`gsap\.(?:to|from|fromTo|timeline|registerPlugin|set|context)`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // UI frameworks
  // ─────────────────────────────────────────────────────────────
  {
    name: "Tailwind CSS",
    category: "UI frameworks",
    website: "https://tailwindcss.com",
    patterns: {
      scripts: [
        r`tailwindcss`,
        r`tailwind(?:\.min)?\.css`,
        r`tailwind(?:css)?@(\d+(?:\.\d+)*)`,
      ],
      html: [r`--tw-|data-tailwind`],
      css: [
        r`tailwindcss\s+v(\d+(?:\.\d+)*)`,
        r`tailwind(?:css)?@(\d+(?:\.\d+)*)`,
        r`--tw-`,
      ],
      // Heurística sobre tokens de clase para detectar Tailwind aunque su CSS
      // no se haya podido descargar (builds estáticas, CDNs bloqueados...).
      // Solo se aceptan firmas poco ambiguas: valores arbitrarios `[...]` o
      // utilidades con prefijo responsive. Clases genéricas como `sr-only` o
      // `antialiased` existen en muchos frameworks y no deben bastar.
      classes: [
        r`^(?:sm|md|lg|xl|2xl):(?:flex|grid|hidden|block|inline-flex|inline-block|text-|p[xytrbl]?-|m[xytrbl]?-|gap-|space-|w-|h-|bg-|grid-cols-|flex-|items-|justify-|rounded|border|font-|leading-|tracking-|animate-)`,
        r`^-?(?:m[trblxy]?|p[trblxy]?|w|h|top|right|bottom|left|inset|gap|space-[xy]|translate-[xy]|rotate|scale|grid-cols|grid-rows)-\[[^\]]+\]$`,
        r`^(?:bg|text|border|ring|from|via|to|fill|stroke|shadow|outline|decoration|accent|caret)-\[[^\]]+\]$`,
      ],
      url: [r`tailwindcss`],
    },
  },
  {
    name: "Bootstrap",
    category: "UI frameworks",
    website: "https://getbootstrap.com",
    patterns: {
      scripts: [
        r`bootstrap(?:\.bundle)?(?:\.min)?\.js`,
        r`bootstrap@(\d+(?:\.\d+)*)`,
        r`bootstrap(?:\.min)?\.css`,
      ],
      css: [r`bootstrap\s+v(\d+(?:\.\d+)*)`, r`--bs-`],
      // `btn-primary`, `d-flex`, etc. son clases demasiado comunes en CSS
      // propio o en otros frameworks; solo se usan firmas de rejilla/navbar.
      classes: [
        r`^(?:col-(?:xs|sm|md|lg|xl|xxl)-(?:\d+|auto)|navbar-expand-(?:sm|md|lg|xl|xxl))$`,
      ],
    },
  },
  {
    name: "Material UI",
    category: "UI frameworks",
    website: "https://mui.com",
    patterns: {
      scripts: [r`@mui|material-ui`],
      html: [r`MuiButton|MuiBox|makeStyles`],
    },
  },
  {
    name: "Chakra UI",
    category: "UI frameworks",
    website: "https://chakra-ui.com",
    patterns: {
      scripts: [r`@chakra-ui|chakra-ui`],
      html: [r`chakra-`],
    },
  },
  {
    name: "Bulma",
    category: "UI frameworks",
    website: "https://bulma.io",
    patterns: {
      scripts: [r`bulma(?:\.min)?\.css`],
      html: [r`is-primary|is-link|navbar-burger`],
    },
  },
  {
    name: "Foundation",
    category: "UI frameworks",
    website: "https://get.foundation",
    patterns: {
      scripts: [r`foundation(?:\.min)?\.css`],
      html: [r`data-foundation`],
    },
  },
  {
    name: "Ant Design",
    category: "UI frameworks",
    website: "https://ant.design",
    patterns: {
      scripts: [r`antd|ant-design`],
      html: [r`ant-btn|ant-layout`],
    },
  },
  {
    name: "Semantic UI",
    category: "UI frameworks",
    website: "https://semantic-ui.com",
    patterns: {
      scripts: [r`semantic(?:\.min)?\.css`],
      html: [r`ui button|ui container`],
    },
  },
  {
    name: "DaisyUI",
    category: "UI frameworks",
    website: "https://daisyui.com",
    patterns: {
      scripts: [r`daisyui`],
      css: [
        r`daisyui`,
        r`\.(?:modal-box|drawer-toggle|drawer-side|drawer-overlay|mockup-code|mockup-browser|swap-on|swap-off)\b`,
      ],
      html: [
        r`data-theme="(?:cupcake|bumblebee|synthwave|cyberpunk|valentine|halloween|lofi|wireframe|cmyk|lemonade|dracula|acid)"`,
      ],
      // Evitamos clases genéricas (`btn`, `card`, `menu`...) que también
      // aparecen en hojas de estilo y componentes propios.
      classes: [
        r`^(?:modal-box|drawer-toggle|drawer-side|drawer-overlay|swap-on|swap-off|mockup-code|mockup-browser|mockup-phone|stats-vertical|stats-horizontal|steps-vertical|tabs-boxed)$`,
      ],
    },
  },
  {
    name: "Radix UI",
    category: "UI frameworks",
    website: "https://www.radix-ui.com",
    patterns: {
      scripts: [r`@radix-ui|radix-ui`],
      html: [r`data-radix-`],
    },
  },
  {
    name: "shadcn/ui",
    category: "UI frameworks",
    website: "https://ui.shadcn.com",
    patterns: {
      scripts: [r`shadcn`],
      html: [r`data-shadcn|shadcn-ui`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Font scripts
  // ─────────────────────────────────────────────────────────────
  {
    name: "Google Fonts",
    category: "Font scripts",
    website: "https://fonts.google.com",
    patterns: {
      scripts: [r`fonts\.googleapis\.com|fonts\.gstatic\.com`],
      resources: [r`fonts\.googleapis\.com|fonts\.gstatic\.com`],
    },
  },
  {
    name: "Adobe Fonts",
    category: "Font scripts",
    website: "https://fonts.adobe.com",
    patterns: {
      scripts: [r`use\.typekit\.net|typekit`],
      resources: [r`use\.typekit\.net|typekit\.net`],
    },
  },
  {
    name: "Font Awesome",
    category: "Font scripts",
    website: "https://fontawesome.com",
    patterns: {
      scripts: [r`font-?awesome|fontawesome|kit\.fontawesome\.com`],
      resources: [r`use\.fontawesome\.com|kit\.fontawesome\.com`],
      css: [
        r`--fa-|\.fa-(?:solid|regular|brands|light|thin|duotone)\b|font\s+awesome`,
      ],
      classes: [r`^fa-(?:solid|regular|brands|light|thin|duotone)$`],
    },
  },
  {
    name: "Fontello",
    category: "Font scripts",
    website: "https://fontello.com",
    patterns: {
      scripts: [r`fontello`],
      css: [r`fontello`],
      classes: [r`^icon-[a-z0-9-]+$`],
    },
  },
  {
    name: "Ionicons",
    category: "Font scripts",
    website: "https://ionic.io/ionicons",
    patterns: {
      scripts: [r`ionicons`],
      resources: [r`ionicons`],
      css: [r`ionicons|\.ion-[a-z0-9-]+:`],
      classes: [r`^ion-[a-z0-9-]+$`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // CMS
  // ─────────────────────────────────────────────────────────────
  {
    name: "WordPress",
    category: "CMS",
    website: "https://wordpress.org",
    implies: ["PHP"],
    patterns: {
      meta: { generator: r`WordPress\s*(\d+(?:\.\d+)*)?` },
      html: [r`wp-content|wp-includes|wp-json`],
      scripts: [r`wp-content|wp-includes`],
      cookies: [r`wordpress_|wp-settings-`],
    },
  },
  {
    name: "Shopify",
    category: "CMS",
    website: "https://www.shopify.com",
    patterns: {
      html: [
        r`cdn\.shopify\.com|shopifycdn\.com|myshopify\.com|shopify-features`,
      ],
      scripts: [r`cdn\.shopify\.com|shopifycdn\.com|myshopify\.com|shopify`],
      cookies: [r`_shopify_s|_shopify_y`],
    },
  },
  {
    name: "Wix",
    category: "CMS",
    website: "https://www.wix.com",
    patterns: {
      meta: { generator: r`Wix\.com` },
      html: [r`wixstatic\.com|parastorage\.com|wix-code|wix-warmup|wix-bi`],
      scripts: [r`wixstatic|parastorage|wix-code|wix\.com/`],
    },
  },
  {
    name: "Drupal",
    category: "CMS",
    website: "https://www.drupal.org",
    implies: ["PHP"],
    patterns: {
      meta: { generator: r`Drupal\s*(\d+(?:\.\d+)*)?` },
      html: [
        r`data-drupal|drupal-settings-json|drupalSettings|/sites/default/files/|/core/misc/drupal`,
      ],
      scripts: [r`/sites/default/files/|/core/misc/drupal|drupal\.js`],
      cookies: [r`SESS[0-9a-f]+`],
    },
  },
  {
    name: "Webflow",
    category: "CMS",
    website: "https://webflow.com",
    patterns: {
      meta: { generator: r`Webflow` },
      html: [
        r`data-wf-|website-files\.com|webflow\.io|assets\.webflow\.com`,
      ],
      scripts: [
        r`webflow(?:\.min)?\.js|website-files\.com|webflow\.io|webflow\.com/`,
      ],
    },
  },
  {
    name: "Joomla",
    category: "CMS",
    website: "https://www.joomla.org",
    implies: ["PHP"],
    patterns: {
      meta: { generator: r`Joomla!?\s*(\d+(?:\.\d+)*)?` },
      html: [r`/media/jui/|/media/system/js/|option=com_`],
      scripts: [r`/media/jui/|/media/system/js/|/components/com_`],
    },
  },
  {
    name: "Squarespace",
    category: "CMS",
    website: "https://www.squarespace.com",
    patterns: {
      meta: { generator: r`Squarespace` },
      html: [
        r`static1\.squarespace\.com|squarespace-cdn\.com|sqs-block|squarespace\.com/universal/scripts`,
      ],
      scripts: [
        r`static1\.squarespace\.com|squarespace-cdn\.com|squarespace\.com/universal/scripts`,
      ],
    },
  },
  {
    name: "Ghost",
    category: "CMS",
    website: "https://ghost.org",
    implies: ["Node.js"],
    patterns: {
      meta: { generator: r`Ghost\s*(\d+(?:\.\d+)*)?` },
      html: [r`ghost-(?:url|api)|/assets/built/|data-ghost`],
    },
  },
  {
    name: "Magento",
    category: "CMS",
    website: "https://business.adobe.com/products/magento/magento-commerce.html",
    patterns: {
      html: [
        r`mage/cookies|static/frontend/|data-mage-init|requirejs-config|Magento_`,
      ],
      scripts: [r`mage/cookies|static/frontend/|requirejs-config|magento`],
      cookies: [r`mage-cache-sessid`],
    },
  },
  {
    name: "PrestaShop",
    category: "CMS",
    website: "https://www.prestashop-project.org",
    implies: ["PHP"],
    patterns: {
      meta: { generator: r`PrestaShop` },
      html: [r`var\s+prestashop\s*=|prestashop-|/modules/ps_`],
      scripts: [r`prestashop`],
      cookies: [r`PrestaShop-`],
    },
  },
  {
    name: "HubSpot CMS",
    category: "CMS",
    website: "https://www.hubspot.com/products/cms",
    patterns: {
      html: [r`hs-sites|hsforms|hubspotusercontent|hubspot\.com/forms`],
      scripts: [r`hs-scripts|hsforms|hubspot`],
    },
  },
  {
    name: "Contentful",
    category: "CMS",
    website: "https://www.contentful.com",
    patterns: {
      html: [r`ctfassets\.net|cdn\.contentful\.com`],
      scripts: [r`ctfassets\.net|cdn\.contentful\.com`],
    },
  },
  {
    name: "Sanity",
    category: "CMS",
    website: "https://www.sanity.io",
    patterns: {
      html: [r`cdn\.sanity\.io|\.api\.sanity\.io|sanity-project`],
      scripts: [r`cdn\.sanity\.io|\.api\.sanity\.io|sanity-project|sanity\.studio`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Analytics y marketing
  // ─────────────────────────────────────────────────────────────
  {
    name: "Google Analytics",
    category: "Analytics y marketing",
    website: "https://analytics.google.com",
    patterns: {
      scripts: [
        r`googletagmanager\.com/gtag/js`,
        r`google-analytics\.com/analytics\.js`,
      ],
      js: [r`gtag\(|ga\('(?:create|send|require)'`],
    },
  },
  {
    name: "Google Tag Manager",
    category: "Analytics y marketing",
    website: "https://tagmanager.google.com",
    patterns: {
      scripts: [r`googletagmanager\.com/gtm\.js|gtm\.js`],
      js: [r`dataLayer`],
    },
  },
  {
    name: "Meta Pixel",
    category: "Analytics y marketing",
    website: "https://business.facebook.com",
    patterns: {
      scripts: [r`connect\.facebook\.net|fbevents\.js`],
      js: [r`fbq\(`],
    },
  },
  {
    name: "Hotjar",
    category: "Analytics y marketing",
    website: "https://www.hotjar.com",
    patterns: {
      scripts: [r`static\.hotjar\.com|hotjar`],
      js: [r`hjid`],
    },
  },
  {
    name: "Microsoft Clarity",
    category: "Analytics y marketing",
    website: "https://clarity.microsoft.com",
    patterns: {
      scripts: [r`clarity\.ms|clarity`],
      js: [r`clarity\(`],
    },
  },
  {
    name: "Segment",
    category: "Analytics y marketing",
    website: "https://segment.com",
    patterns: {
      scripts: [r`cdn\.segment\.com|segment`],
      js: [r`analytics\.load`],
    },
  },
  {
    name: "Mixpanel",
    category: "Analytics y marketing",
    website: "https://mixpanel.com",
    patterns: {
      scripts: [r`cdn\.mxpnl\.com|mixpanel`],
      js: [r`mixpanel\.`],
    },
  },
  {
    name: "Plausible",
    category: "Analytics y marketing",
    website: "https://plausible.io",
    patterns: {
      scripts: [r`plausible\.io|plausible`],
    },
  },
  {
    name: "Matomo",
    category: "Analytics y marketing",
    website: "https://matomo.org",
    patterns: {
      scripts: [r`matomo|piwik`],
      js: [r`_paq`],
    },
  },
  {
    name: "HubSpot Analytics",
    category: "Analytics y marketing",
    website: "https://www.hubspot.com",
    patterns: {
      scripts: [r`hs-analytics|hs-scripts`],
    },
  },
  {
    name: "LinkedIn Insight Tag",
    category: "Analytics y marketing",
    website: "https://business.linkedin.com/marketing-solutions/insight-tag",
    patterns: {
      scripts: [r`snap\.licdn\.com|linkedin`],
      js: [r`_linkedin_partner_id`],
    },
  },
  {
    name: "TikTok Pixel",
    category: "Analytics y marketing",
    website: "https://business.tiktok.com",
    patterns: {
      scripts: [r`analytics\.tiktok\.com|tiktok`],
      js: [r`ttq\.`],
    },
  },
  {
    name: "X Pixel",
    category: "Analytics y marketing",
    website: "https://business.x.com",
    patterns: {
      scripts: [r`static\.ads-twitter\.com|twitter`],
      js: [r`twq\(`],
    },
  },
  {
    name: "Amplitude",
    category: "Analytics y marketing",
    website: "https://amplitude.com",
    patterns: {
      scripts: [r`cdn\.amplitude\.com|amplitude`],
      js: [r`amplitude\.`],
    },
  },
  {
    name: "PostHog",
    category: "Analytics y marketing",
    website: "https://posthog.com",
    patterns: {
      scripts: [r`posthog|us\.posthog\.com|eu\.posthog\.com`],
      js: [r`posthog\.`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Hosting / PaaS
  // ─────────────────────────────────────────────────────────────
  {
    name: "Vercel",
    category: "Hosting / PaaS",
    website: "https://vercel.com",
    patterns: {
      headers: {
        "x-vercel-id": ".*",
        server: r`Vercel`,
        "x-vercel-cache": ".*",
      },
      url: [r`\.vercel\.app`],
      scripts: [r`/_vercel/insights|/_vercel/speed-insights`],
      resources: [r`/_vercel/image|\.vercel\.app`],
    },
  },
  {
    name: "Netlify",
    category: "Hosting / PaaS",
    website: "https://www.netlify.com",
    patterns: {
      headers: { "x-nf-request-id": ".*", server: r`Netlify` },
      url: [r`\.netlify\.app`],
    },
  },
  {
    name: "GitHub Pages",
    category: "Hosting / PaaS",
    website: "https://pages.github.com",
    patterns: {
      url: [r`\.github\.io`],
    },
  },
  {
    name: "Amazon S3",
    category: "Hosting / PaaS",
    website: "https://aws.amazon.com/s3/",
    patterns: {
      headers: {
        server: r`AmazonS3`,
        "x-amz-request-id": ".*",
      },
      resources: [r`\.s3[.-][a-z0-9-]*\.amazonaws\.com|s3\.amazonaws\.com|s3\.dualstack\.`],
    },
  },
  {
    name: "AWS",
    category: "Hosting / PaaS",
    website: "https://aws.amazon.com",
    patterns: {
      headers: {
        "x-amz-cf-id": ".*",
        "x-amz-request-id": ".*",
      },
    },
  },
  {
    name: "Cloudflare Pages",
    category: "Hosting / PaaS",
    website: "https://pages.cloudflare.com",
    patterns: {
      url: [r`\.pages\.dev`],
    },
  },
  {
    name: "Firebase Hosting",
    category: "Hosting / PaaS",
    website: "https://firebase.google.com/docs/hosting",
    patterns: {
      url: [r`\.web\.app|\.firebaseapp\.com`],
    },
  },
  {
    name: "Heroku",
    category: "Hosting / PaaS",
    website: "https://www.heroku.com",
    patterns: {
      headers: { server: r`Heroku` },
      url: [r`\.herokuapp\.com`],
    },
  },
  {
    name: "Render",
    category: "Hosting / PaaS",
    website: "https://render.com",
    patterns: {
      headers: {
        "x-render-routing": ".*",
        server: r`Render`,
      },
      url: [r`\.onrender\.com`],
    },
  },
  {
    name: "DigitalOcean App Platform",
    category: "Hosting / PaaS",
    website: "https://www.digitalocean.com/products/app-platform",
    patterns: {
      headers: {
        "x-do-app-origin": ".*",
        "x-do-origin-request-id": ".*",
      },
      url: [r`\.ondigitalocean\.app`],
    },
  },
  {
    name: "Azure",
    category: "Hosting / PaaS",
    website: "https://azure.microsoft.com",
    patterns: {
      headers: { "x-azure-ref": ".*", "x-msedge-ref": ".*" },
      url: [r`\.azurewebsites\.net|\.cloudapp\.azure\.com`],
    },
  },
  {
    name: "Google Cloud",
    category: "Hosting / PaaS",
    website: "https://cloud.google.com",
    patterns: {
      headers: {
        server: r`Google Frontend`,
        "x-cloud-trace-context": ".*",
      },
      url: [r`\.run\.app|\.appspot\.com`],
    },
  },
  {
    name: "Fly.io",
    category: "Hosting / PaaS",
    website: "https://fly.io",
    patterns: {
      headers: {
        "fly-request-id": ".*",
        server: r`Fly`,
      },
      url: [r`\.fly\.dev`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Web server (ampliación)
  // ─────────────────────────────────────────────────────────────
  {
    name: "lighttpd",
    category: "Web server",
    website: "https://www.lighttpd.net",
    patterns: {
      headers: { server: r`lighttpd(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "Tengine",
    category: "Web server",
    website: "https://tengine.taobao.org",
    patterns: {
      headers: { server: r`Tengine(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "HAProxy",
    category: "Web server",
    website: "https://www.haproxy.org",
    patterns: {
      headers: { server: r`HAProxy` },
    },
  },
  {
    name: "Cowboy",
    category: "Web server",
    website: "https://ninenines.eu",
    patterns: {
      headers: { server: r`Cowboy(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "Undertow",
    category: "Web server",
    website: "https://undertow.io",
    patterns: {
      headers: { server: r`Undertow(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "WildFly",
    category: "Web server",
    website: "https://www.wildfly.org",
    implies: ["Java"],
    patterns: {
      headers: {
        server: r`WildFly|JBoss(?:/(\d+(?:\.\d+)*))?`,
        "x-powered-by": r`JBoss`,
      },
    },
  },
  {
    name: "GlassFish",
    category: "Web server",
    website: "https://glassfish.org",
    implies: ["Java"],
    patterns: {
      headers: { server: r`(?:GlassFish|Payara)(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "Oracle WebLogic",
    category: "Web server",
    website: "https://www.oracle.com/java/weblogic/",
    implies: ["Java"],
    patterns: {
      headers: { server: r`WebLogic(?:/(\d+(?:\.\d+)*))?` },
      cookies: [r`ADMINCONSOLESESSION`],
    },
  },
  {
    name: "IBM WebSphere",
    category: "Web server",
    website: "https://www.ibm.com/products/websphere-application-server",
    implies: ["Java"],
    patterns: {
      headers: { server: r`WebSphere(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "Cherokee",
    category: "Web server",
    website: "https://cherokee-project.com",
    patterns: {
      headers: { server: r`Cherokee(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "H2O",
    category: "Web server",
    website: "https://h2o.examp1e.net",
    patterns: {
      headers: { server: r`h2o(?:/(\d+(?:\.\d+)*))?` },
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Reverse proxy / CDN (ampliación)
  // ─────────────────────────────────────────────────────────────
  {
    name: "jsDelivr",
    category: "Reverse proxy / CDN",
    website: "https://www.jsdelivr.com",
    patterns: {
      scripts: [r`cdn\.jsdelivr\.net`],
    },
  },
  {
    name: "unpkg",
    category: "Reverse proxy / CDN",
    website: "https://unpkg.com",
    patterns: {
      scripts: [r`unpkg\.com`],
    },
  },
  {
    name: "cdnjs",
    category: "Reverse proxy / CDN",
    website: "https://cdnjs.com",
    patterns: {
      scripts: [r`cdnjs\.cloudflare\.com`],
    },
  },
  {
    name: "Google Hosted Libraries",
    category: "Reverse proxy / CDN",
    website: "https://developers.google.com/speed/libraries",
    patterns: {
      scripts: [r`ajax\.googleapis\.com/ajax/libs/`],
    },
  },
  {
    name: "Alibaba Cloud CDN",
    category: "Reverse proxy / CDN",
    website: "https://www.alibabacloud.com/product/cdn",
    patterns: {
      headers: {
        "ali-swift-global-savetime": ".*",
        eagleid: ".*",
      },
    },
  },
  {
    name: "Cloudinary",
    category: "Reverse proxy / CDN",
    website: "https://cloudinary.com",
    patterns: {
      scripts: [r`res\.cloudinary\.com|cloudinary\.com`],
      resources: [r`res\.cloudinary\.com|cloudinary\.com`],
      html: [r`res\.cloudinary\.com/`],
    },
  },
  {
    name: "imgix",
    category: "Reverse proxy / CDN",
    website: "https://www.imgix.com",
    patterns: {
      scripts: [r`(?:[a-z0-9-]+\.)?imgix\.net/`],
      resources: [r`(?:[a-z0-9-]+\.)?imgix\.net/`],
      html: [r`(?:[a-z0-9-]+\.)?imgix\.net/`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Lenguajes de programación (ampliación)
  // ─────────────────────────────────────────────────────────────
  {
    name: "Perl",
    category: "Lenguajes de programación",
    website: "https://www.perl.org",
    patterns: {
      headers: {
        "x-powered-by": r`Perl(?:/(\d+(?:\.\d+)*))?`,
        server: r`mod_perl(?:/(\d+(?:\.\d+)*))?`,
      },
      cookies: [r`CGISESSID`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Web frameworks (ampliación)
  // ─────────────────────────────────────────────────────────────
  {
    name: "NestJS",
    category: "Web frameworks",
    website: "https://nestjs.com",
    implies: ["Node.js"],
    patterns: {
      scripts: [r`@nestjs`],
      js: [r`NestFactory\.create|@nestjs/common`],
    },
  },
  {
    name: "AdonisJS",
    category: "Web frameworks",
    website: "https://adonisjs.com",
    implies: ["Node.js"],
    patterns: {
      cookies: [r`adonis-session`, r`adonis-session-values`],
      scripts: [r`adonis(?:\.js)?(?:@|/)`],
    },
  },
  {
    name: "Yii",
    category: "Web frameworks",
    website: "https://www.yiiframework.com",
    implies: ["PHP"],
    patterns: {
      cookies: [r`YII_CSRF_TOKEN`, r`yii_csrf_token`],
      html: [r`yii-debug|Yii Framework`],
      scripts: [r`/yii/assets/`],
    },
  },
  {
    name: "CakePHP",
    category: "Web frameworks",
    website: "https://cakephp.org",
    implies: ["PHP"],
    patterns: {
      cookies: [r`CAKEPHP`],
      html: [r`cakephp`],
    },
  },
  {
    name: "Zend Framework",
    category: "Web frameworks",
    website: "https://framework.zend.com",
    implies: ["PHP"],
    patterns: {
      headers: { "x-powered-by": r`Zend` },
      cookies: [r`Zend_Locale`],
    },
  },
  {
    name: "Jakarta Server Faces",
    category: "Web frameworks",
    website: "https://jakarta.ee/specifications/faces/",
    implies: ["Java"],
    patterns: {
      html: [r`javax\.faces\.ViewState|jakarta\.faces\.ViewState`],
      scripts: [r`javax\.faces|jakarta\.faces`],
    },
  },
  {
    name: "Vaadin",
    category: "Web frameworks",
    website: "https://vaadin.com",
    implies: ["Java"],
    patterns: {
      scripts: [r`vaadin`],
      html: [r`vaadin-|v-loading-indicator`],
      css: [r`--vaadin-`],
    },
  },
  {
    name: "Streamlit",
    category: "Web frameworks",
    website: "https://streamlit.io",
    implies: ["Python"],
    patterns: {
      scripts: [r`streamlit`],
      html: [r`streamlit`],
    },
  },
  {
    name: "Gradio",
    category: "Web frameworks",
    website: "https://www.gradio.app",
    implies: ["Python"],
    patterns: {
      scripts: [r`gradio`],
      html: [r`gradio`],
    },
  },
  {
    name: "Qwik",
    category: "Web frameworks",
    website: "https://qwik.dev",
    patterns: {
      scripts: [r`qwik`],
      html: [r`q:container|qwik-container|data-qwik|__qwik`],
      js: [r`qwik`],
    },
  },
  {
    name: "Eleventy",
    category: "Web frameworks",
    website: "https://www.11ty.dev",
    patterns: {
      meta: { generator: r`Eleventy` },
      html: [r`eleventy`],
    },
  },
  {
    name: "Hugo",
    category: "Web frameworks",
    website: "https://gohugo.io",
    patterns: {
      meta: { generator: r`Hugo(?:\s+v?(\d+(?:\.\d+)*))?` },
      html: [r`hugo`],
    },
  },
  {
    name: "Jekyll",
    category: "Web frameworks",
    website: "https://jekyllrb.com",
    patterns: {
      meta: { generator: r`Jekyll(?:\s+v?(\d+(?:\.\d+)*))?` },
      html: [r`jekyll`],
    },
  },
  {
    name: "Hexo",
    category: "Web frameworks",
    website: "https://hexo.io",
    patterns: {
      meta: { generator: r`Hexo(?:\s+v?(\d+(?:\.\d+)*))?` },
      html: [r`hexo`],
    },
  },
  {
    name: "Docusaurus",
    category: "Web frameworks",
    website: "https://docusaurus.io",
    implies: ["React"],
    patterns: {
      meta: { generator: r`Docusaurus(?:\s+v?(\d+(?:\.\d+)*))?` },
      html: [r`docusaurus`],
      scripts: [r`docusaurus`],
    },
  },
  {
    name: "VitePress",
    category: "Web frameworks",
    website: "https://vitepress.dev",
    implies: ["Vue.js"],
    patterns: {
      html: [r`vitepress`],
      scripts: [r`vitepress`],
    },
  },
  {
    name: "VuePress",
    category: "Web frameworks",
    website: "https://vuepress.vuejs.org",
    implies: ["Vue.js"],
    patterns: {
      html: [r`vuepress`],
      scripts: [r`vuepress`],
    },
  },
  {
    name: "RedwoodJS",
    category: "Web frameworks",
    website: "https://redwoodjs.com",
    implies: ["React", "Node.js"],
    patterns: {
      html: [r`__REDWOOD__|redwoodjs|redwood-app`],
      scripts: [r`redwood`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // JavaScript frameworks y librerías (ampliación)
  // ─────────────────────────────────────────────────────────────
  {
    name: "React Router",
    category: "JavaScript frameworks y librerías",
    website: "https://reactrouter.com",
    implies: ["React"],
    patterns: {
      scripts: [
        r`react-router(?:-dom)?(?:@|/)(\d+(?:\.\d+)*)`,
        r`react-router(?:-dom)?(?:\.min)?\.js`,
      ],
      js: [r`createBrowserRouter|BrowserRouter|react-router`],
    },
  },
  {
    name: "Redux",
    category: "JavaScript frameworks y librerías",
    website: "https://redux.js.org",
    patterns: {
      scripts: [
        r`redux(?:@|/)(\d+(?:\.\d+)*)`,
        r`redux(?:\.min)?\.js`,
        r`@reduxjs`,
      ],
      js: [r`__REDUX_DEVTOOLS_EXTENSION__|createSlice\(|configureStore\(`],
    },
  },
  {
    name: "TanStack Query",
    category: "JavaScript frameworks y librerías",
    website: "https://tanstack.com/query",
    patterns: {
      scripts: [r`@tanstack|(?:react|vue|svelte)-query`],
      js: [r`QueryClient|useQuery\(`],
    },
  },
  {
    name: "Vue Router",
    category: "JavaScript frameworks y librerías",
    website: "https://router.vuejs.org",
    implies: ["Vue.js"],
    patterns: {
      scripts: [
        r`vue-router(?:@|/)(\d+(?:\.\d+)*)`,
        r`vue-router(?:\.min)?\.js`,
      ],
      js: [r`VueRouter|createWebHistory|createWebHashHistory`],
    },
  },
  {
    name: "Pinia",
    category: "JavaScript frameworks y librerías",
    website: "https://pinia.vuejs.org",
    implies: ["Vue.js"],
    patterns: {
      scripts: [r`pinia(?:@|/)(\d+(?:\.\d+)*)`, r`pinia(?:\.min)?\.js`],
      js: [r`defineStore\(|createPinia`],
    },
  },
  {
    name: "Lodash",
    category: "JavaScript frameworks y librerías",
    website: "https://lodash.com",
    patterns: {
      scripts: [
        r`lodash(?:@|/)(\d+(?:\.\d+)*)`,
        r`lodash(?:\.min)?\.js`,
      ],
      js: [r`__lodash_hash_undefined__`],
    },
  },
  {
    name: "Moment.js",
    category: "JavaScript frameworks y librerías",
    website: "https://momentjs.com",
    patterns: {
      scripts: [
        r`moment(?:@|/)(\d+(?:\.\d+)*)`,
        r`moment(?:\.min)?\.js`,
      ],
      js: [r`moment\.version|moment\.fn|moment\.locale`],
    },
  },
  {
    name: "Day.js",
    category: "JavaScript frameworks y librerías",
    website: "https://day.js.org",
    patterns: {
      scripts: [
        r`dayjs(?:@|/)(\d+(?:\.\d+)*)`,
        r`dayjs(?:\.min)?\.js`,
      ],
      js: [r`dayjs\.extend|dayjs\.locale`],
    },
  },
  {
    name: "Axios",
    category: "JavaScript frameworks y librerías",
    website: "https://axios-http.com",
    patterns: {
      scripts: [
        r`axios(?:@|/)(\d+(?:\.\d+)*)`,
        r`axios(?:\.min)?\.js`,
      ],
      js: [r`axios\.create\(|axios\.defaults|axios\.interceptors`],
    },
  },
  {
    name: "D3.js",
    category: "JavaScript frameworks y librerías",
    website: "https://d3js.org",
    patterns: {
      scripts: [r`d3(?:@|/)(\d+(?:\.\d+)*)`, r`d3(?:\.min)?\.js`],
      js: [r`d3\.select|d3\.scale|d3\.force`],
    },
  },
  {
    name: "Chart.js",
    category: "JavaScript frameworks y librerías",
    website: "https://www.chartjs.org",
    patterns: {
      scripts: [
        r`chart\.js(?:@|/)(\d+(?:\.\d+)*)`,
        r`chart(?:\.umd)?(?:\.min)?\.js`,
      ],
      js: [r`new Chart\(|Chart\.register`],
    },
  },
  {
    name: "Apache ECharts",
    category: "JavaScript frameworks y librerías",
    website: "https://echarts.apache.org",
    patterns: {
      scripts: [
        r`echarts(?:@|/)(\d+(?:\.\d+)*)`,
        r`echarts(?:\.min)?\.js`,
      ],
      js: [r`echarts\.init`],
    },
  },
  {
    name: "Highcharts",
    category: "JavaScript frameworks y librerías",
    website: "https://www.highcharts.com",
    patterns: {
      scripts: [
        r`highcharts(?:@|/)(\d+(?:\.\d+)*)`,
        r`highcharts(?:\.min)?\.js`,
      ],
      js: [r`Highcharts\.chart`],
    },
  },
  {
    name: "Leaflet",
    category: "JavaScript frameworks y librerías",
    website: "https://leafletjs.com",
    patterns: {
      scripts: [
        r`leaflet(?:@|/)(\d+(?:\.\d+)*)`,
        r`leaflet(?:\.min)?\.js`,
      ],
      // `L.map(` coincide con cualquier `.map(` minificado; `L.tileLayer`
      // solo aparece en Leaflet.
      js: [r`L\.tileLayer|leaflet`],
    },
  },
  {
    name: "Mapbox GL JS",
    category: "JavaScript frameworks y librerías",
    website: "https://docs.mapbox.com/mapbox-gl-js/",
    patterns: {
      scripts: [
        r`mapbox-gl(?:@|/)(\d+(?:\.\d+)*)`,
        r`mapbox-gl(?:\.min)?\.js`,
      ],
      js: [r`mapboxgl\.Map|mapboxgl\.accessToken`],
    },
  },
  {
    name: "Swiper",
    category: "JavaScript frameworks y librerías",
    website: "https://swiperjs.com",
    patterns: {
      scripts: [
        r`swiper(?:@|/)(\d+(?:\.\d+)*)`,
        r`swiper(?:\.min)?\.js`,
      ],
      html: [r`swiper-slide|swiper-container`],
    },
  },
  {
    name: "AOS",
    category: "JavaScript frameworks y librerías",
    website: "https://michalsnik.github.io/aos/",
    patterns: {
      scripts: [r`aos(?:@|/)(\d+(?:\.\d+)*)`, r`aos(?:\.min)?\.js`],
      html: [r`data-aos=`],
      css: [r`\[data-aos\]`],
    },
  },
  {
    name: "Lottie",
    category: "JavaScript frameworks y librerías",
    website: "https://airbnb.io/lottie/",
    patterns: {
      scripts: [
        r`lottie(?:-web)?(?:@|/)(\d+(?:\.\d+)*)`,
        r`lottie(?:\.min)?\.js`,
      ],
      js: [r`lottie\.loadAnimation|bodymovin`],
    },
  },
  {
    name: "Anime.js",
    category: "JavaScript frameworks y librerías",
    website: "https://animejs.com",
    patterns: {
      scripts: [
        r`anime(?:js)?(?:@|/)(\d+(?:\.\d+)*)`,
        r`anime(?:\.min)?\.js`,
      ],
      js: [r`anime\.(?:timeline|stagger|remove|setDashoffset|path)\b`],
    },
  },
  {
    name: "Popper.js",
    category: "JavaScript frameworks y librerías",
    website: "https://popper.js.org",
    patterns: {
      scripts: [
        r`popper(?:\.js)?(?:@|/)(\d+(?:\.\d+)*)`,
        r`popper(?:\.min)?\.js`,
        r`@popperjs`,
      ],
      js: [r`Popper\.createPopper|createPopper`],
    },
  },
  {
    name: "Floating UI",
    category: "JavaScript frameworks y librerías",
    website: "https://floating-ui.com",
    patterns: {
      scripts: [r`@floating-ui|floating-ui`],
      js: [r`computePosition`],
    },
  },
  {
    name: "Lit",
    category: "JavaScript frameworks y librerías",
    website: "https://lit.dev",
    patterns: {
      scripts: [
        r`lit(?:@|/)(\d+(?:\.\d+)*)`,
        r`lit(?:\.min)?\.js`,
        r`@lit/`,
      ],
      js: [r`LitElement`],
    },
  },
  {
    name: "Knockout",
    category: "JavaScript frameworks y librerías",
    website: "https://knockoutjs.com",
    patterns: {
      scripts: [
        r`knockout(?:@|/)(\d+(?:\.\d+)*)`,
        r`knockout(?:\.min)?\.js`,
      ],
      html: [r`data-bind=`],
      js: [r`ko\.observable|ko\.applyBindings`],
    },
  },
  {
    name: "Mithril",
    category: "JavaScript frameworks y librerías",
    website: "https://mithril.js.org",
    patterns: {
      scripts: [
        r`mithril(?:@|/)(\d+(?:\.\d+)*)`,
        r`mithril(?:\.min)?\.js`,
      ],
      // No se usa `m.render` en JS: con la bandera `i` coincide con cualquier
      // `m.render(` de código minificado ajeno a Mithril.
    },
  },
  {
    name: "Aurelia",
    category: "JavaScript frameworks y librerías",
    website: "https://aurelia.io",
    patterns: {
      scripts: [r`aurelia`],
      html: [r`aurelia-app`],
    },
  },
  {
    name: "Turbo",
    category: "JavaScript frameworks y librerías",
    website: "https://turbo.hotwired.dev",
    patterns: {
      scripts: [
        r`turbo(?:@|/)(\d+(?:\.\d+)*)`,
        r`turbo(?:\.min)?\.js`,
        r`@hotwired/turbo`,
      ],
      html: [r`data-turbo|turbo-frame|turbo-stream`],
    },
  },
  {
    name: "jQuery UI",
    category: "JavaScript frameworks y librerías",
    website: "https://jqueryui.com",
    implies: ["jQuery"],
    patterns: {
      scripts: [
        r`jquery-ui(?:@|/)(\d+(?:\.\d+)*)`,
        r`jquery-ui(?:\.min)?\.js`,
      ],
      html: [r`ui-widget|ui-dialog|ui-datepicker`],
    },
  },
  {
    name: "Underscore.js",
    category: "JavaScript frameworks y librerías",
    website: "https://underscorejs.org",
    patterns: {
      scripts: [
        r`underscore(?:@|/)(\d+(?:\.\d+)*)`,
        r`underscore(?:\.min)?\.js`,
      ],
    },
  },
  {
    name: "Select2",
    category: "JavaScript frameworks y librerías",
    website: "https://select2.org",
    implies: ["jQuery"],
    patterns: {
      scripts: [
        r`select2(?:@|/)(\d+(?:\.\d+)*)`,
        r`select2(?:\.min)?\.js`,
      ],
      html: [r`select2-container|select2-hidden-accessible`],
    },
  },
  {
    name: "Socket.IO",
    category: "JavaScript frameworks y librerías",
    website: "https://socket.io",
    patterns: {
      scripts: [
        r`socket\.io(?:@|/)(\d+(?:\.\d+)*)`,
        r`socket\.io(?:\.min)?\.js`,
      ],
      js: [r`io\.connect|socket\.io`],
    },
  },
  {
    name: "Partytown",
    category: "JavaScript frameworks y librerías",
    website: "https://partytown.qwik.dev",
    patterns: {
      scripts: [r`partytown`],
      html: [r`type="text/partytown"`],
    },
  },
  {
    name: "Sentry",
    category: "JavaScript frameworks y librerías",
    website: "https://sentry.io",
    patterns: {
      scripts: [r`browser\.sentry-cdn\.com|sentry-cdn\.com|@sentry/`],
      js: [r`Sentry\.init|__SENTRY__`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // UI frameworks (ampliación)
  // ─────────────────────────────────────────────────────────────
  {
    name: "Vuetify",
    category: "UI frameworks",
    website: "https://vuetifyjs.com",
    implies: ["Vue.js"],
    patterns: {
      scripts: [
        r`vuetify(?:@|/)(\d+(?:\.\d+)*)`,
        r`vuetify(?:\.min)?\.js`,
      ],
      html: [r`v-application|v-app-bar|v-main`],
      css: [r`--v-theme-`],
    },
  },
  {
    name: "Quasar",
    category: "UI frameworks",
    website: "https://quasar.dev",
    implies: ["Vue.js"],
    patterns: {
      scripts: [
        r`quasar(?:@|/)(\d+(?:\.\d+)*)`,
        r`quasar(?:\.min)?\.(?:js|css)`,
      ],
      classes: [r`^q-(?:layout|page|btn|drawer|toolbar)(?:$|[_-])`],
    },
  },
  {
    name: "Element Plus",
    category: "UI frameworks",
    website: "https://element-plus.org",
    implies: ["Vue.js"],
    patterns: {
      scripts: [r`element-plus`],
      classes: [r`^el-(?:button|input|select|menu|dialog|table)(?:$|[_-])`],
      css: [r`--el-color-`],
    },
  },
  {
    name: "PrimeVue",
    category: "UI frameworks",
    website: "https://primevue.org",
    implies: ["Vue.js"],
    patterns: {
      scripts: [r`primevue`],
      js: [r`app\.use\(PrimeVue`],
    },
  },
  {
    name: "PrimeReact",
    category: "UI frameworks",
    website: "https://primereact.org",
    implies: ["React"],
    patterns: {
      scripts: [r`primereact`],
      js: [r`primereact`],
    },
  },
  {
    name: "Mantine",
    category: "UI frameworks",
    website: "https://mantine.dev",
    patterns: {
      scripts: [r`@mantine|mantine`],
      classes: [r`^mantine-`],
      css: [r`--mantine-`],
    },
  },
  {
    name: "Flowbite",
    category: "UI frameworks",
    website: "https://flowbite.com",
    patterns: {
      scripts: [r`flowbite`],
      html: [r`data-modal-target=|data-drawer-target=|data-dropdown-toggle=`],
    },
  },
  {
    name: "Headless UI",
    category: "UI frameworks",
    website: "https://headlessui.com",
    patterns: {
      scripts: [r`@headlessui`],
      html: [r`data-headlessui-state`],
    },
  },
  {
    name: "Materialize",
    category: "UI frameworks",
    website: "https://materializecss.com",
    patterns: {
      scripts: [r`materialize(?:\.min)?\.(?:js|css)`],
      css: [r`materialize\s+v?(\d+(?:\.\d+)*)`],
      html: [r`waves-effect`],
    },
  },
  {
    name: "UIkit",
    category: "UI frameworks",
    website: "https://getuikit.com",
    patterns: {
      scripts: [r`uikit(?:\.min)?\.(?:js|css)`],
      classes: [
        r`^uk-(?:nav|navbar|button|card|container|grid|section|icon)(?:$|[_-])`,
      ],
    },
  },
  {
    name: "PureCSS",
    category: "UI frameworks",
    website: "https://purecss.io",
    patterns: {
      scripts: [r`pure(?:-min)?\.css`],
      classes: [r`^pure-(?:g|u|menu|form|button)(?:$|[_-])`],
    },
  },
  {
    name: "Styled Components",
    category: "UI frameworks",
    website: "https://styled-components.com",
    patterns: {
      scripts: [r`styled-components`],
      html: [r`data-styled`],
    },
  },
  {
    name: "Ionic",
    category: "UI frameworks",
    website: "https://ionicframework.com",
    patterns: {
      scripts: [r`@ionic/|ionic(?:\.bundle|\.esm)?\.js`],
      html: [r`ion-app|ion-page|ion-content|ion-router-outlet`],
    },
  },
  {
    name: "HeroUI",
    category: "UI frameworks",
    website: "https://www.heroui.com",
    implies: ["React"],
    patterns: {
      scripts: [r`@heroui|@nextui-org`],
      html: [r`data-heroui|heroui-`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Font scripts (ampliación)
  // ─────────────────────────────────────────────────────────────
  {
    name: "Material Icons",
    category: "Font scripts",
    website: "https://fonts.google.com/icons",
    patterns: {
      scripts: [
        r`fonts\.googleapis\.com/icon\?family=Material|fonts\.gstatic\.com/s/material(?:icons|symbols)`,
        r`material(?:-symbols|-icons)?(?:\.min)?\.css`,
      ],
      resources: [
        r`fonts\.googleapis\.com/icon\?family=Material|fonts\.gstatic\.com/s/material(?:icons|symbols)`,
      ],
      classes: [r`^material-(?:icons|symbols)(?:-outlined|-rounded|-sharp)?$`],
    },
  },
  {
    name: "Bootstrap Icons",
    category: "Font scripts",
    website: "https://icons.getbootstrap.com",
    patterns: {
      scripts: [r`bootstrap-icons(?:\.min)?\.css|bootstrap-icons@`],
      resources: [r`bootstrap-icons`],
      css: [r`\.bi-[a-z0-9-]+::?before|font-family:\s*["']?bootstrap-icons`],
    },
  },
  {
    name: "Lucide",
    category: "Font scripts",
    website: "https://lucide.dev",
    patterns: {
      scripts: [r`lucide(?:\.min)?\.js|lucide-static|@lucide`],
      html: [r`data-lucide=`],
      classes: [r`^lucide(?:-icon)?$`],
    },
  },
  {
    name: "Heroicons",
    category: "Font scripts",
    website: "https://heroicons.com",
    patterns: {
      scripts: [r`heroicons|@heroicons`],
    },
  },
  {
    name: "Feather Icons",
    category: "Font scripts",
    website: "https://feathericons.com",
    patterns: {
      scripts: [r`feather(?:\.min)?\.js|feather-icons`],
      html: [r`data-feather=`],
    },
  },
  {
    name: "Simple Icons",
    category: "Font scripts",
    website: "https://simpleicons.org",
    patterns: {
      scripts: [r`simple-icons|simpleicons`],
    },
  },
  {
    name: "Iconify",
    category: "Font scripts",
    website: "https://iconify.design",
    patterns: {
      scripts: [r`iconify`],
      resources: [r`api\.iconify\.design|code\.iconify\.design`],
      html: [r`iconify-icon`],
      classes: [r`^iconify(?:-icon)?$`],
    },
  },
  {
    name: "Remix Icon",
    category: "Font scripts",
    website: "https://remixicon.com",
    patterns: {
      scripts: [r`remixicon(?:\.min)?\.css|remixicon@`],
    },
  },
  {
    name: "Tabler Icons",
    category: "Font scripts",
    website: "https://tabler.io/icons",
    patterns: {
      scripts: [r`tabler-icons(?:\.min)?\.css|@tabler/icons`],
      html: [r`class="(?:[^"]*\s)?ti\s+ti-[a-z0-9-]+`],
    },
  },
  {
    name: "Phosphor Icons",
    category: "Font scripts",
    website: "https://phosphoricons.com",
    patterns: {
      scripts: [r`phosphor-icons|@phosphor-icons`],
    },
  },
  {
    name: "Fontsource",
    category: "Font scripts",
    website: "https://fontsource.org",
    patterns: {
      scripts: [r`fontsource`],
    },
  },
  {
    name: "Bunny Fonts",
    category: "Font scripts",
    website: "https://fonts.bunny.net",
    patterns: {
      scripts: [r`fonts\.bunny\.net`],
    },
  },
  {
    name: "Fontshare",
    category: "Font scripts",
    website: "https://www.fontshare.com",
    patterns: {
      scripts: [r`(?:api|fonts)\.fontshare\.com`],
    },
  },
  {
    name: "Glyphicons",
    category: "Font scripts",
    website: "https://getbootstrap.com/docs/3.4/components/",
    patterns: {
      html: [r`class="(?:[^"]*\s)?glyphicon\s+glyphicon-[a-z0-9-]+`],
    },
  },
  {
    name: "Themify Icons",
    category: "Font scripts",
    website: "https://themify.me/themify-icons",
    patterns: {
      scripts: [r`themify(?:\.min)?\.css|themify-icons`],
    },
  },
  {
    name: "Octicons",
    category: "Font scripts",
    website: "https://primer.style/octicons/",
    patterns: {
      scripts: [r`octicons`],
      html: [r`class="(?:[^"]*\s)?octicon\s+octicon-`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // CMS (ampliación)
  // ─────────────────────────────────────────────────────────────
  {
    name: "WooCommerce",
    category: "CMS",
    website: "https://woocommerce.com",
    implies: ["WordPress"],
    patterns: {
      html: [r`wc-ajax|wc_add_to_cart|wc-block|woocommerce-page|woocommerce-no-js|woocommerce-cart|woocommerce-checkout`],
      scripts: [r`woocommerce|wc-blocks`],
      cookies: [r`woocommerce_`],
      css: [r`woocommerce|wc-blocks`],
    },
  },
  {
    name: "Elementor",
    category: "CMS",
    website: "https://elementor.com",
    implies: ["WordPress"],
    patterns: {
      html: [r`elementor-(?:element|widget|section|kit|page|frontend)|data-elementor`],
      scripts: [r`elementor`],
      css: [r`elementor-(?:element|widget|section|kit|page|frontend)|\.elementor\b`],
    },
  },
  {
    name: "Divi",
    category: "CMS",
    website: "https://www.elegantthemes.com/gallery/divi/",
    implies: ["WordPress"],
    patterns: {
      html: [r`et_pb_`],
      scripts: [r`divi(?:\.min)?\.js|divi/`],
      css: [r`et_pb_|et-divi`],
    },
  },
  {
    name: "Blogger",
    category: "CMS",
    website: "https://www.blogger.com",
    patterns: {
      meta: { generator: r`Blogger` },
      html: [r`blogger\.com|blogspot\.com|blogger-template`],
      scripts: [r`blogger`],
    },
  },
  {
    name: "Tumblr",
    category: "CMS",
    website: "https://www.tumblr.com",
    patterns: {
      scripts: [r`assets\.tumblr\.com|tumblr(?:\.min)?\.js`],
      html: [r`assets\.tumblr\.com|tumblr_`],
    },
  },
  {
    name: "Craft CMS",
    category: "CMS",
    website: "https://craftcms.com",
    implies: ["PHP"],
    patterns: {
      meta: { generator: r`Craft CMS` },
      cookies: [r`CRAFT_CSRF_TOKEN`, r`CraftSessionId`],
      html: [r`craftcms`],
    },
  },
  {
    name: "Statamic",
    category: "CMS",
    website: "https://statamic.com",
    implies: ["PHP"],
    patterns: {
      meta: { generator: r`Statamic` },
      cookies: [r`statamic_session`],
      html: [r`statamic`],
    },
  },
  {
    name: "Kirby",
    category: "CMS",
    website: "https://getkirby.com",
    patterns: {
      meta: { generator: r`Kirby` },
      scripts: [r`/kirby/`],
    },
  },
  {
    name: "TYPO3",
    category: "CMS",
    website: "https://typo3.org",
    implies: ["PHP"],
    patterns: {
      meta: { generator: r`TYPO3` },
      cookies: [r`fe_typo_user`, r`be_typo_user`],
      html: [r`typo3`],
    },
  },
  {
    name: "Contao",
    category: "CMS",
    website: "https://contao.org",
    implies: ["PHP"],
    patterns: {
      meta: { generator: r`Contao` },
      cookies: [r`BE_USER_AUTH`, r`FE_USER_AUTH`],
      html: [r`contao`],
    },
  },
  {
    name: "Umbraco",
    category: "CMS",
    website: "https://umbraco.com",
    implies: ["ASP.NET"],
    patterns: {
      meta: { generator: r`Umbraco` },
      cookies: [r`UMB_UCONTEXT`, r`UMB-XSRF-TOKEN`],
      html: [r`umbraco`],
    },
  },
  {
    name: "Adobe Experience Manager",
    category: "CMS",
    website: "https://business.adobe.com/products/experience-manager/adobe-experience-manager.html",
    implies: ["Java"],
    patterns: {
      html: [r`/etc\.clientlibs/|/content/dam/|granite\.`],
      scripts: [r`/etc\.clientlibs/|/content/dam/`],
    },
  },
  {
    name: "Directus",
    category: "CMS",
    website: "https://directus.io",
    patterns: {
      cookies: [r`directus_refresh_token`, r`directus_session_token`],
      html: [r`directus`],
      scripts: [r`directus`],
    },
  },
  {
    name: "Prismic",
    category: "CMS",
    website: "https://prismic.io",
    patterns: {
      scripts: [r`prismic`],
      html: [r`prismic\.io|prismic-`],
    },
  },
  {
    name: "Storyblok",
    category: "CMS",
    website: "https://www.storyblok.com",
    patterns: {
      scripts: [r`storyblok`],
      html: [r`storyblok`],
    },
  },
  {
    name: "Contentstack",
    category: "CMS",
    website: "https://www.contentstack.com",
    patterns: {
      scripts: [r`contentstack`],
      html: [r`contentstack`],
    },
  },
  {
    name: "DatoCMS",
    category: "CMS",
    website: "https://www.datocms.com",
    patterns: {
      scripts: [r`datocms`],
      html: [r`datocms`],
    },
  },
  {
    name: "Payload CMS",
    category: "CMS",
    website: "https://payloadcms.com",
    implies: ["Node.js"],
    patterns: {
      cookies: [r`payload-token`],
      html: [r`payloadcms|__PAYLOAD`],
      scripts: [r`payloadcms`],
    },
  },
  {
    name: "October CMS",
    category: "CMS",
    website: "https://octobercms.com",
    implies: ["PHP"],
    patterns: {
      meta: { generator: r`October CMS` },
      cookies: [r`october_session`],
      html: [r`octobercms`],
    },
  },
  {
    name: "OpenCart",
    category: "CMS",
    website: "https://www.opencart.com",
    implies: ["PHP"],
    patterns: {
      cookies: [r`OCSESSID`],
      html: [r`opencart`],
      scripts: [r`opencart`],
    },
  },
  {
    name: "osCommerce",
    category: "CMS",
    website: "https://www.oscommerce.com",
    implies: ["PHP"],
    patterns: {
      cookies: [r`osCsid`],
      html: [r`oscommerce`],
    },
  },
  {
    name: "Salesforce Commerce Cloud",
    category: "CMS",
    website: "https://www.salesforce.com/commerce/",
    patterns: {
      cookies: [r`dwsid`, r`dwanonymous_`],
      html: [r`demandware`],
      scripts: [r`demandware`],
    },
  },
  {
    name: "BigCommerce",
    category: "CMS",
    website: "https://www.bigcommerce.com",
    patterns: {
      cookies: [r`SHOP_SESSION_TOKEN`],
      html: [r`bigcommerce`],
      scripts: [r`bigcommerce`],
    },
  },
  {
    name: "Shopware",
    category: "CMS",
    website: "https://www.shopware.com",
    implies: ["PHP"],
    patterns: {
      html: [r`shopware`],
      scripts: [r`shopware`],
    },
  },
  {
    name: "MODX",
    category: "CMS",
    website: "https://modx.com",
    implies: ["PHP"],
    patterns: {
      meta: { generator: r`MODX` },
      html: [r`modx`],
    },
  },
  {
    name: "Grav",
    category: "CMS",
    website: "https://getgrav.org",
    implies: ["PHP"],
    patterns: {
      meta: { generator: r`Grav` },
      html: [r`/user/themes/|grav-theme`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Analytics y marketing (ampliación)
  // ─────────────────────────────────────────────────────────────
  {
    name: "Google Ads",
    category: "Analytics y marketing",
    website: "https://ads.google.com",
    patterns: {
      scripts: [r`googleadservices\.com|googlesyndication\.com|doubleclick\.net`],
      js: [r`gtag\('config',\s*'AW-|google_conversion_id`],
    },
  },
  {
    name: "Google AdSense",
    category: "Analytics y marketing",
    website: "https://adsense.google.com",
    patterns: {
      scripts: [r`pagead2\.googlesyndication\.com/pagead/js/adsbygoogle\.js`],
      html: [r`adsbygoogle`],
      js: [r`adsbygoogle`],
    },
  },
  {
    name: "Vercel Analytics",
    category: "Analytics y marketing",
    website: "https://vercel.com/analytics",
    patterns: {
      scripts: [r`/_vercel/insights/script\.js|va\.vercel-scripts\.com`],
      js: [r`va\('pageview'|va\('event'`],
    },
  },
  {
    name: "Vercel Speed Insights",
    category: "Analytics y marketing",
    website: "https://vercel.com/docs/speed-insights",
    patterns: {
      scripts: [
        r`/_vercel/speed-insights/script\.js|vitals\.vercel-scripts\.com`,
      ],
      js: [r`speed-insights|window\.si\b`],
    },
  },
  {
    name: "Cloudflare Web Analytics",
    category: "Analytics y marketing",
    website: "https://www.cloudflare.com/web-analytics/",
    patterns: {
      scripts: [r`static\.cloudflareinsights\.com/beacon(?:\.min)?\.js`],
      js: [r`__cfBeacon|cloudflareinsights`],
    },
  },
  {
    name: "Adobe Analytics",
    category: "Analytics y marketing",
    website: "https://business.adobe.com/products/analytics/adobe-analytics.html",
    patterns: {
      scripts: [r`omtrdc\.net|2o7\.net|sc\.omtrdc\.net`],
      // `s.t(` es demasiado genérico en JavaScript minificado.
      js: [r`AppMeasurement|s\.account\s*=`],
    },
  },
  {
    name: "Adobe Launch",
    category: "Analytics y marketing",
    website: "https://business.adobe.com/products/experience-platform/tags.html",
    patterns: {
      scripts: [r`assets\.adobedtm\.com|adobedtm\.com`],
      js: [r`_satellite`],
    },
  },
  {
    name: "Heap",
    category: "Analytics y marketing",
    website: "https://www.heap.io",
    patterns: {
      scripts: [r`heap-analytics\.com|heapanalytics\.com`],
      js: [r`heap\.loaded|heap\.track\(|heap\.identify\(`],
    },
  },
  {
    name: "FullStory",
    category: "Analytics y marketing",
    website: "https://www.fullstory.com",
    patterns: {
      scripts: [r`fullstory\.com|fs\.fullstory\.com`],
      js: [r`FS\.identify|fullstory`],
    },
  },
  {
    name: "Crazy Egg",
    category: "Analytics y marketing",
    website: "https://www.crazyegg.com",
    patterns: {
      scripts: [r`crazyegg\.com|script\.crazyegg\.com`],
      js: [r`window\.CE2\b|crazyegg`],
    },
  },
  {
    name: "Lucky Orange",
    category: "Analytics y marketing",
    website: "https://www.luckyorange.com",
    patterns: {
      scripts: [r`luckyorange\.com|luckyorange\.net`],
      js: [r`__lo_site_id|luckyorange`],
    },
  },
  {
    name: "Yandex Metrica",
    category: "Analytics y marketing",
    website: "https://metrica.yandex.com",
    patterns: {
      scripts: [r`mc\.yandex\.ru|metrika`],
      js: [r`ym\(\s*\d{5,}`],
    },
  },
  {
    name: "Baidu Analytics",
    category: "Analytics y marketing",
    website: "https://tongji.baidu.com",
    patterns: {
      scripts: [r`hm\.baidu\.com`],
      js: [r`_hmt`],
    },
  },
  {
    name: "Clicky",
    category: "Analytics y marketing",
    website: "https://clicky.com",
    patterns: {
      scripts: [r`static\.getclicky\.com`],
      js: [r`clicky`],
    },
  },
  {
    name: "Statcounter",
    category: "Analytics y marketing",
    website: "https://statcounter.com",
    patterns: {
      scripts: [r`statcounter\.com`],
      js: [r`sc_project`],
    },
  },
  {
    name: "Fathom",
    category: "Analytics y marketing",
    website: "https://usefathom.com",
    patterns: {
      scripts: [r`usefathom\.com|cdn\.usefathom\.com`],
      js: [r`fathom`],
    },
  },
  {
    name: "Umami",
    category: "Analytics y marketing",
    website: "https://umami.is",
    patterns: {
      scripts: [r`umami(?:\.min)?\.js|umami@`],
      js: [r`umami\.track`],
    },
  },
  {
    name: "Simple Analytics",
    category: "Analytics y marketing",
    website: "https://www.simpleanalytics.com",
    patterns: {
      scripts: [r`simpleanalyticscdn\.com|simpleanalytics\.com`],
    },
  },
  {
    name: "Snowplow",
    category: "Analytics y marketing",
    website: "https://snowplow.io",
    patterns: {
      scripts: [r`snowplow`],
      js: [r`snowplow`],
    },
  },
  {
    name: "Tealium",
    category: "Analytics y marketing",
    website: "https://tealium.com",
    patterns: {
      scripts: [r`tiqcdn\.com|tealium`],
      js: [r`utag\.`],
    },
  },
  {
    name: "Braze",
    category: "Analytics y marketing",
    website: "https://www.braze.com",
    patterns: {
      scripts: [r`braze\.com|appboy`],
      js: [r`braze\.|appboy`],
    },
  },
  {
    name: "Intercom",
    category: "Analytics y marketing",
    website: "https://www.intercom.com",
    patterns: {
      scripts: [r`intercomcdn\.com|widget\.intercom\.io`],
      js: [r`Intercom\(`],
    },
  },
  {
    name: "Drift",
    category: "Analytics y marketing",
    website: "https://www.drift.com",
    patterns: {
      scripts: [r`js\.driftt\.com|drift\.com`],
      js: [r`drift\.(?:load|api|widget|identify|track)`],
    },
  },
  {
    name: "Crisp",
    category: "Analytics y marketing",
    website: "https://crisp.chat",
    patterns: {
      scripts: [r`crisp\.chat|client\.crisp\.chat`],
      js: [r`\$crisp`],
    },
  },
  {
    name: "Zendesk Chat",
    category: "Analytics y marketing",
    website: "https://www.zendesk.com/chat/",
    patterns: {
      scripts: [r`zdassets\.com|zopim|zendesk\.com`],
      // `zE(` coincidía con cualquier `ze(` en bundles minificados.
      js: [r`\$zopim|zE\.(?:activate|identify|show|setLocale)`],
    },
  },
  {
    name: "Tawk.to",
    category: "Analytics y marketing",
    website: "https://www.tawk.to",
    patterns: {
      scripts: [r`embed\.tawk\.to`],
      js: [r`Tawk_API`],
    },
  },
  {
    name: "Mailchimp",
    category: "Analytics y marketing",
    website: "https://mailchimp.com",
    patterns: {
      scripts: [r`chimpstatic\.com|mailchimp`],
      js: [r`mc\.list|mailchimp`],
    },
  },
  {
    name: "Klaviyo",
    category: "Analytics y marketing",
    website: "https://www.klaviyo.com",
    patterns: {
      scripts: [r`klaviyo\.com|klaviyo\.js`],
      js: [r`_learnq`],
    },
  },
  {
    name: "OneSignal",
    category: "Analytics y marketing",
    website: "https://onesignal.com",
    patterns: {
      scripts: [r`onesignal\.com|OneSignal`],
      js: [r`OneSignal`],
    },
  },
  {
    name: "Criteo",
    category: "Analytics y marketing",
    website: "https://www.criteo.com",
    patterns: {
      scripts: [r`criteo\.com|static\.criteo\.net`],
      js: [r`criteo`],
    },
  },
  {
    name: "Taboola",
    category: "Analytics y marketing",
    website: "https://www.taboola.com",
    patterns: {
      scripts: [r`taboola\.com`],
      js: [r`_taboola`],
    },
  },
  {
    name: "Pinterest Tag",
    category: "Analytics y marketing",
    website: "https://business.pinterest.com",
    patterns: {
      scripts: [r`ct\.pinterest\.com|pintrk`],
      js: [r`pintrk\(`],
    },
  },
  {
    name: "Snap Pixel",
    category: "Analytics y marketing",
    website: "https://businesshelp.snapchat.com",
    patterns: {
      scripts: [r`sc-static\.net|snap\.sc`],
      js: [r`snaptr\(`],
    },
  },
  {
    name: "Reddit Pixel",
    category: "Analytics y marketing",
    website: "https://business.reddithelp.com",
    patterns: {
      scripts: [r`redditstatic\.com/ads|reddit\.com/ads`],
      js: [r`rdt\(`],
    },
  },
  {
    name: "Microsoft Advertising UET",
    category: "Analytics y marketing",
    website: "https://ads.microsoft.com",
    patterns: {
      scripts: [r`bat\.bing\.com|uetq`],
      js: [r`uetq`],
    },
  },
  {
    name: "New Relic",
    category: "Analytics y marketing",
    website: "https://newrelic.com",
    patterns: {
      scripts: [r`js-agent\.newrelic\.com|bam\.nr-data\.net|nr-data\.net`],
      js: [r`NREUM`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Hosting / PaaS (ampliación)
  // ─────────────────────────────────────────────────────────────
  {
    name: "AWS Amplify",
    category: "Hosting / PaaS",
    website: "https://aws.amazon.com/amplify/",
    patterns: {
      url: [r`\.amplifyapp\.com`],
    },
  },
  {
    name: "Azure Static Web Apps",
    category: "Hosting / PaaS",
    website: "https://azure.microsoft.com/products/app-service/static",
    patterns: {
      url: [r`\.azurestaticapps\.net`],
    },
  },
  {
    name: "GitLab Pages",
    category: "Hosting / PaaS",
    website: "https://docs.gitlab.com/ee/user/project/pages/",
    patterns: {
      url: [r`\.gitlab\.io`],
    },
  },
  {
    name: "Cloudflare Workers",
    category: "Hosting / PaaS",
    website: "https://workers.cloudflare.com",
    patterns: {
      url: [r`\.workers\.dev`],
      headers: { "cf-worker": ".*" },
    },
  },
  {
    name: "Deno Deploy",
    category: "Hosting / PaaS",
    website: "https://deno.com/deploy",
    patterns: {
      url: [r`\.deno\.dev`],
      headers: { server: r`deno` },
    },
  },
  {
    name: "Railway",
    category: "Hosting / PaaS",
    website: "https://railway.app",
    patterns: {
      url: [r`\.up\.railway\.app`],
      headers: { "x-railway-request-id": ".*" },
    },
  },
  {
    name: "Koyeb",
    category: "Hosting / PaaS",
    website: "https://www.koyeb.com",
    patterns: {
      url: [r`\.koyeb\.app`],
    },
  },
  {
    name: "Northflank",
    category: "Hosting / PaaS",
    website: "https://northflank.com",
    patterns: {
      url: [r`\.northflank\.app`],
    },
  },
  {
    name: "Surge.sh",
    category: "Hosting / PaaS",
    website: "https://surge.sh",
    patterns: {
      url: [r`\.surge\.sh`],
      headers: { server: r`surge` },
    },
  },
  {
    name: "Glitch",
    category: "Hosting / PaaS",
    website: "https://glitch.com",
    patterns: {
      url: [r`\.glitch\.me`],
    },
  },
  {
    name: "Pantheon",
    category: "Hosting / PaaS",
    website: "https://pantheon.io",
    patterns: {
      headers: { "x-pantheon-styx-hostname": ".*" },
      cookies: [r`STYXKEY`],
    },
  },
  {
    name: "Supabase",
    category: "Hosting / PaaS",
    website: "https://supabase.com",
    patterns: {
      scripts: [r`@supabase|supabase-js`],
      url: [r`\.supabase\.co`],
    },
  },
  {
    name: "Firebase",
    category: "Hosting / PaaS",
    website: "https://firebase.google.com",
    patterns: {
      scripts: [r`firebase(?:-app)?(?:@|\.min\.js|\.js)`],
      url: [r`\.firebaseio\.com`],
    },
  },
  {
    name: "Appwrite",
    category: "Hosting / PaaS",
    website: "https://appwrite.io",
    patterns: {
      scripts: [r`appwrite`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Web server (segunda ampliación)
  // ─────────────────────────────────────────────────────────────
  {
    name: "Traefik",
    category: "Web server",
    website: "https://traefik.io",
    patterns: {
      headers: { server: r`Traefik(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "Google Web Server",
    category: "Web server",
    website: "https://www.google.com/",
    patterns: {
      headers: { server: r`gws` },
    },
  },
  {
    name: "Yaws",
    category: "Web server",
    website: "https://yaws.hyber.org",
    patterns: {
      headers: { server: r`Yaws(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "Puma",
    category: "Web server",
    website: "https://puma.io",
    implies: ["Ruby"],
    patterns: {
      headers: { server: r`Puma(?:/(\d+(?:\.\d+)*))?` },
    },
  },
  {
    name: "Unicorn",
    category: "Web server",
    website: "https://yhbt.net/unicorn/",
    implies: ["Ruby"],
    patterns: {
      headers: { server: r`Unicorn(?:/(\d+(?:\.\d+)*))?` },
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Reverse proxy / CDN (segunda ampliación)
  // ─────────────────────────────────────────────────────────────
  {
    name: "ImageKit",
    category: "Reverse proxy / CDN",
    website: "https://imagekit.io",
    patterns: {
      scripts: [r`ik\.imagekit\.io|imagekit\.io`],
      resources: [r`ik\.imagekit\.io|imagekit\.io`],
    },
  },
  {
    name: "Cloudflare Images",
    category: "Reverse proxy / CDN",
    website: "https://www.cloudflare.com/developer-platform/cloudflare-images/",
    patterns: {
      scripts: [r`imagedelivery\.net`],
      resources: [r`imagedelivery\.net`],
    },
  },
  {
    name: "Statically",
    category: "Reverse proxy / CDN",
    website: "https://statically.io",
    patterns: {
      scripts: [r`cdn\.statically\.io`],
      resources: [r`cdn\.statically\.io`],
    },
  },
  {
    name: "esm.sh",
    category: "Reverse proxy / CDN",
    website: "https://esm.sh",
    patterns: {
      scripts: [r`esm\.sh/`],
      resources: [r`esm\.sh/`],
    },
  },
  {
    name: "Skypack",
    category: "Reverse proxy / CDN",
    website: "https://www.skypack.dev",
    patterns: {
      scripts: [r`cdn\.skypack\.dev`],
      resources: [r`cdn\.skypack\.dev`],
    },
  },
  {
    name: "jspm",
    category: "Reverse proxy / CDN",
    website: "https://jspm.org",
    patterns: {
      scripts: [r`jspm\.io|ga\.jspm\.io`],
      resources: [r`jspm\.io|ga\.jspm\.io`],
    },
  },
  {
    name: "CDN77",
    category: "Reverse proxy / CDN",
    website: "https://www.cdn77.com",
    patterns: {
      headers: { server: r`CDN77` },
      scripts: [r`cdn77\.org`],
      resources: [r`cdn77\.org`],
    },
  },
  {
    name: "CacheFly",
    category: "Reverse proxy / CDN",
    website: "https://www.cachefly.com",
    patterns: {
      headers: { server: r`CacheFly` },
      scripts: [r`cachefly\.net`],
      resources: [r`cachefly\.net`],
    },
  },
  {
    name: "Azure CDN",
    category: "Reverse proxy / CDN",
    website: "https://azure.microsoft.com/products/cdn/",
    patterns: {
      resources: [r`\.azureedge\.net`],
      url: [r`\.azureedge\.net`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Web frameworks (segunda ampliación)
  // ─────────────────────────────────────────────────────────────
  {
    name: "Fresh",
    category: "Web frameworks",
    website: "https://fresh.deno.dev",
    patterns: {
      scripts: [r`/_frsh/|fresh(?:\.deno)?\.js`],
      html: [r`data-fresh-|fresh-island|__FRSH_`],
    },
  },
  {
    name: "Blazor",
    category: "Web frameworks",
    website: "https://dotnet.microsoft.com/apps/aspnet/web-apps/blazor",
    implies: ["ASP.NET"],
    patterns: {
      scripts: [r`_framework/blazor(?:\.webassembly)?(?:\.min)?\.js`],
      html: [r`blazor\.webassembly|blazor-server|data-blazor`],
    },
  },
  {
    name: "aiohttp",
    category: "Web frameworks",
    website: "https://docs.aiohttp.org",
    implies: ["Python"],
    patterns: {
      headers: {
        server: r`(?:Python/\d+(?:\.\d+)*\s+)?aiohttp/(\d+(?:\.\d+)*)`,
      },
    },
  },
  {
    name: "Tornado",
    category: "Web frameworks",
    website: "https://www.tornadoweb.org",
    implies: ["Python"],
    patterns: {
      headers: { server: r`TornadoServer/(\d+(?:\.\d+)*)` },
    },
  },
  {
    name: "Bottle",
    category: "Web frameworks",
    website: "https://bottlepy.org",
    implies: ["Python"],
    patterns: {
      headers: { server: r`Bottle/(\d+(?:\.\d+)*)` },
    },
  },
  {
    name: "Play Framework",
    category: "Web frameworks",
    website: "https://www.playframework.com",
    implies: ["Java"],
    patterns: {
      cookies: [r`PLAY_SESSION`],
      html: [r`play\.framework|data-play-`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // JavaScript frameworks y librerías (segunda ampliación)
  // ─────────────────────────────────────────────────────────────
  {
    name: "SWR",
    category: "JavaScript frameworks y librerías",
    website: "https://swr.vercel.app",
    patterns: {
      scripts: [r`swr(?:@|/)`],
      js: [r`useSWR(?:Infinite|Mutation)?\(|SWRConfig\b`],
    },
  },
  {
    name: "MobX",
    category: "JavaScript frameworks y librerías",
    website: "https://mobx.js.org",
    patterns: {
      scripts: [r`mobx(?:@|/)`],
      js: [r`mobx\.(?:observable|action|makeAutoObservable|autorun)`],
    },
  },
  {
    name: "Zustand",
    category: "JavaScript frameworks y librerías",
    website: "https://zustand-demo.pmnd.rs",
    patterns: {
      scripts: [r`zustand(?:@|/)`],
      js: [r`zustand`],
    },
  },
  {
    name: "RxJS",
    category: "JavaScript frameworks y librerías",
    website: "https://rxjs.dev",
    patterns: {
      scripts: [r`rxjs(?:@|/)`],
      js: [r`rxjs|BehaviorSubject|ReplaySubject`],
    },
  },
  {
    name: "Apollo GraphQL",
    category: "JavaScript frameworks y librerías",
    website: "https://www.apollographql.com",
    patterns: {
      scripts: [r`@apollo/client|apollo-client`],
      js: [r`ApolloClient\b|ApolloProvider\b`],
    },
  },
  {
    name: "Formik",
    category: "JavaScript frameworks y librerías",
    website: "https://formik.org",
    patterns: {
      scripts: [r`formik(?:@|/)`],
      js: [r`useFormik\b|withFormik\b`],
    },
  },
  {
    name: "Slick Carousel",
    category: "JavaScript frameworks y librerías",
    website: "https://kenwheeler.github.io/slick/",
    implies: ["jQuery"],
    patterns: {
      scripts: [r`slick(?:\.min)?\.js|slick-carousel`],
      classes: [r`^slick-(?:slider|list|track)$`],
      css: [r`\.slick-(?:slider|list|track)\b`],
    },
  },
  {
    name: "Splide",
    category: "JavaScript frameworks y librerías",
    website: "https://splidejs.com",
    patterns: {
      scripts: [r`splide(?:\.min)?\.js|@splidejs`],
      classes: [r`^splide(?:$|[_-])`],
      css: [r`\.splide__(?:track|list|slide)\b`],
      js: [r`new Splide\(`],
    },
  },
  {
    name: "GLightbox",
    category: "JavaScript frameworks y librerías",
    website: "https://biati-digital.github.io/glightbox/",
    patterns: {
      scripts: [r`glightbox(?:\.min)?\.(?:js|css)`],
      classes: [r`^glightbox(?:$|[-_])`],
      js: [r`GLightbox\(`],
    },
  },
  {
    name: "Fancybox",
    category: "JavaScript frameworks y librerías",
    website: "https://fancyapps.com/fancybox/",
    patterns: {
      scripts: [r`fancybox(?:\.min)?\.(?:js|css)|@fancyapps`],
      html: [r`data-fancybox\b`],
      js: [r`Fancybox\.bind\(`],
    },
  },
  {
    name: "PhotoSwipe",
    category: "JavaScript frameworks y librerías",
    website: "https://photoswipe.com",
    patterns: {
      scripts: [r`photoswipe(?:\.min)?\.(?:js|css)`],
      html: [r`photoswipe\.com|data-photoswipe`],
      classes: [r`^(?:pswp|photoswipe)(?:$|[-_])`],
      css: [r`\.pswp\b`],
    },
  },
  {
    name: "Tippy.js",
    category: "JavaScript frameworks y librerías",
    website: "https://atomiks.github.io/tippyjs/",
    patterns: {
      scripts: [r`tippy(?:\.umd)?(?:\.min)?\.js|@tippyjs`],
      html: [r`data-tippy\b`],
    },
  },
  {
    name: "Flatpickr",
    category: "JavaScript frameworks y librerías",
    website: "https://flatpickr.js.org",
    patterns: {
      scripts: [r`flatpickr(?:\.min)?\.(?:js|css)`],
      css: [r`\.flatpickr-calendar\b`],
      js: [r`flatpickr\(`],
    },
  },
  {
    name: "date-fns",
    category: "JavaScript frameworks y librerías",
    website: "https://date-fns.org",
    patterns: {
      scripts: [r`date-fns(?:@|/)`],
    },
  },
  {
    name: "Luxon",
    category: "JavaScript frameworks y librerías",
    website: "https://moment.github.io/luxon/",
    patterns: {
      scripts: [r`luxon(?:\.min)?\.js|luxon@`],
      js: [r`DateTime\.from(?:ISO|Format|Object|Millis|Seconds)?\(`],
    },
  },
  {
    name: "XState",
    category: "JavaScript frameworks y librerías",
    website: "https://stately.ai/docs/xstate",
    patterns: {
      scripts: [r`xstate(?:@|/)`],
      js: [r`createMachine\(|xstate`],
    },
  },
  {
    name: "Stripe.js",
    category: "JavaScript frameworks y librerías",
    website: "https://stripe.com/docs/js",
    patterns: {
      scripts: [r`js\.stripe\.com`],
      resources: [r`js\.stripe\.com`],
      js: [r`Stripe\(['"]pk_(?:live|test)_`],
    },
  },
  {
    name: "PayPal",
    category: "JavaScript frameworks y librerías",
    website: "https://developer.paypal.com/sdk/js/",
    patterns: {
      scripts: [r`paypal\.com/sdk/js|paypalobjects\.com`],
      resources: [r`paypalobjects\.com`],
      js: [r`paypal\.Buttons\(|paypal\.SDK`],
    },
  },
  {
    name: "Google Maps",
    category: "JavaScript frameworks y librerías",
    website: "https://developers.google.com/maps/documentation/javascript",
    patterns: {
      scripts: [r`maps\.googleapis\.com/maps/api/js|maps\.google\.com/maps/api/js`],
      resources: [r`maps\.gstatic\.com|maps\.googleapis\.com`],
    },
  },
  {
    name: "MapLibre GL JS",
    category: "JavaScript frameworks y librerías",
    website: "https://maplibre.org",
    patterns: {
      scripts: [r`maplibre-gl(?:@|/|\.js)`],
      js: [r`maplibregl\.Map`],
    },
  },
  {
    name: "OpenLayers",
    category: "JavaScript frameworks y librerías",
    website: "https://openlayers.org",
    patterns: {
      scripts: [r`openlayers(?:@|/|\.js)|ol(?:@|/)`],
      css: [r`\.ol-viewport\b`],
    },
  },
  {
    name: "iframe-resizer",
    category: "JavaScript frameworks y librerías",
    website: "https://github.com/davidjbradshaw/iframe-resizer",
    patterns: {
      scripts: [r`iframe-resizer|iframeResizer`],
      js: [r`iframeResizer\(`],
    },
  },
  {
    name: "Clipboard.js",
    category: "JavaScript frameworks y librerías",
    website: "https://clipboardjs.com",
    patterns: {
      scripts: [r`clipboard(?:\.min)?\.js|clipboard@`],
      js: [r`new ClipboardJS\(`],
    },
  },
  {
    name: "SortableJS",
    category: "JavaScript frameworks y librerías",
    website: "https://sortablejs.github.io/Sortable/",
    patterns: {
      scripts: [r`sortable(?:\.min)?\.js|sortablejs`],
      js: [r`new Sortable\(|Sortable\.create\(`],
    },
  },
  {
    name: "Dropzone",
    category: "JavaScript frameworks y librerías",
    website: "https://www.dropzone.dev",
    patterns: {
      scripts: [r`dropzone(?:\.min)?\.(?:js|css)`],
      css: [r`\.dropzone\b`],
      js: [r`Dropzone\.autoDiscover|new Dropzone\(`],
    },
  },
  {
    name: "Hammer.js",
    category: "JavaScript frameworks y librerías",
    website: "https://hammerjs.github.io",
    patterns: {
      scripts: [r`hammer(?:\.min)?\.js|hammerjs`],
      js: [r`Hammer\.Manager\(`],
    },
  },
  {
    name: "Prism.js",
    category: "JavaScript frameworks y librerías",
    website: "https://prismjs.com",
    patterns: {
      scripts: [r`prism(?:\.min)?\.js|prismjs`],
      css: [r`code\[class\*=['"]language-`],
      classes: [r`^language-[a-z0-9-]+$`],
    },
  },
  {
    name: "Highlight.js",
    category: "JavaScript frameworks y librerías",
    website: "https://highlightjs.org",
    patterns: {
      scripts: [r`highlight(?:\.min)?\.js|highlightjs|@highlightjs`],
      classes: [r`^hljs(?:$|[_-])`],
      css: [r`\.hljs\b`],
      js: [r`hljs\.highlight(?:All|Element)?\(`],
    },
  },
  {
    name: "KaTeX",
    category: "JavaScript frameworks y librerías",
    website: "https://katex.org",
    patterns: {
      scripts: [r`katex(?:\.min)?\.(?:js|css)|katex@`],
      css: [r`\.katex(?:-display|-math)?\b`],
      classes: [r`^katex(?:$|[_-])`],
    },
  },
  {
    name: "MathJax",
    category: "JavaScript frameworks y librerías",
    website: "https://www.mathjax.org",
    patterns: {
      scripts: [r`mathjax(?:@|/|\.js)`],
      html: [r`MathJax\s*=`],
      classes: [r`^MathJax(?:_[a-z0-9]+)?$`],
      js: [r`MathJax\.(?:typeset|tex|startup)`],
    },
  },
  {
    name: "Video.js",
    category: "JavaScript frameworks y librerías",
    website: "https://videojs.com",
    patterns: {
      scripts: [r`video(?:\.min)?\.js|videojs`],
      classes: [r`^video-js(?:$|[_-])`],
      css: [r`\.video-js\b`],
      js: [r`videojs\(`],
    },
  },
  {
    name: "Plyr",
    category: "JavaScript frameworks y librerías",
    website: "https://plyr.io",
    patterns: {
      scripts: [r`plyr(?:\.min)?\.(?:js|css)|plyr@`],
      classes: [r`^plyr(?:$|[_-])`],
      css: [r`\.plyr\b`],
      js: [r`new Plyr\(`],
    },
  },
  {
    name: "HLS.js",
    category: "JavaScript frameworks y librerías",
    website: "https://github.com/video-dev/hls.js",
    patterns: {
      scripts: [r`hls(?:\.min)?\.js|hls\.js@`],
      js: [r`Hls\.isSupported\(|new Hls\(`],
    },
  },
  {
    name: "PixiJS",
    category: "JavaScript frameworks y librerías",
    website: "https://pixijs.com",
    patterns: {
      scripts: [r`pixi(?:\.min)?\.js|pixijs`],
      js: [r`PIXI\.(?:Application|Container|Sprite)\b`],
    },
  },
  {
    name: "Phaser",
    category: "JavaScript frameworks y librerías",
    website: "https://phaser.io",
    patterns: {
      scripts: [r`phaser(?:\.min)?\.js|phaser@`],
      js: [r`Phaser\.(?:Game|Scene|AUTO)\b`],
    },
  },
  {
    name: "Babylon.js",
    category: "JavaScript frameworks y librerías",
    website: "https://www.babylonjs.com",
    patterns: {
      scripts: [r`babylon(?:\.min)?\.js|@babylonjs`],
      js: [r`BABYLON\.(?:Engine|Scene|Vector3)\b`],
    },
  },
  {
    name: "Quill",
    category: "JavaScript frameworks y librerías",
    website: "https://quilljs.com",
    patterns: {
      scripts: [r`quill(?:\.min)?\.(?:js|css)|quill@`],
      classes: [r`^ql-(?:editor|toolbar|container)$`],
      css: [r`\.ql-(?:editor|toolbar|container)\b`],
      js: [r`new Quill\(`],
    },
  },
  {
    name: "TinyMCE",
    category: "JavaScript frameworks y librerías",
    website: "https://www.tiny.cloud",
    patterns: {
      scripts: [r`tinymce(?:\.min)?\.js|tinymce@`],
      classes: [r`^tinymce(?:$|[_-])`],
      js: [r`tinymce\.(?:init|createEditor)`],
    },
  },
  {
    name: "CKEditor",
    category: "JavaScript frameworks y librerías",
    website: "https://ckeditor.com",
    patterns: {
      scripts: [r`ckeditor(?:5)?(?:\.min)?\.js|@ckeditor|ckeditor5`],
      classes: [r`^ck-editor__editable(?:$|[_-])`],
      js: [r`ClassicEditor\.create\(|CKEDITOR\.(?:replace|config)`],
    },
  },
  {
    name: "CodeMirror",
    category: "JavaScript frameworks y librerías",
    website: "https://codemirror.net",
    patterns: {
      scripts: [r`codemirror(?:@|/|\.js)`],
      classes: [r`^CodeMirror(?:$|[_-])`],
      css: [r`\.CodeMirror\b|\.cm-editor\b`],
      js: [r`CodeMirror\.fromTextArea\(`],
    },
  },
  {
    name: "Monaco Editor",
    category: "JavaScript frameworks y librerías",
    website: "https://microsoft.github.io/monaco-editor/",
    patterns: {
      scripts: [r`monaco-editor|monaco\.js`],
      js: [r`monaco\.editor\.(?:create|createModel|defineTheme)\b`],
    },
  },

  // ─────────────────────────────────────────────────────────────
  // Recursos, embeds y plataformas (tercera ampliación)
  // ─────────────────────────────────────────────────────────────
  {
    name: "YouTube Embed",
    category: "JavaScript frameworks y librerías",
    website: "https://www.youtube.com",
    patterns: {
      scripts: [r`youtube\.com/iframe_api|youtube\.com/player_api`],
      resources: [
        r`youtube(?:-nocookie)?\.com/embed/|ytimg\.com/vi/|youtube\.com/s/player/`,
      ],
    },
  },
  {
    name: "Vimeo Player",
    category: "JavaScript frameworks y librerías",
    website: "https://vimeo.com",
    patterns: {
      scripts: [r`player\.vimeo\.com/api`],
      resources: [
        r`player\.vimeo\.com/video/|i\.vimeocdn\.com/video/|vumbnail\.com/`,
      ],
    },
  },
  {
    name: "Wistia",
    category: "JavaScript frameworks y librerías",
    website: "https://wistia.com",
    patterns: {
      scripts: [
        r`fast\.wistia\.net|fast\.wistia\.com|embed\.wistia\.com`,
      ],
      resources: [
        r`fast\.wistia\.net|fast\.wistia\.com|embed\.wistia\.com|embed-ssl\.wistia\.com`,
      ],
    },
  },
  {
    name: "Mux",
    category: "JavaScript frameworks y librerías",
    website: "https://www.mux.com",
    patterns: {
      scripts: [r`cdn\.mux\.com|stream\.mux\.com|@mux/`],
      resources: [r`stream\.mux\.com|image\.mux\.com`],
      js: [r`mux\.player\(|new Mux\(`],
    },
  },
  {
    name: "Google reCAPTCHA",
    category: "JavaScript frameworks y librerías",
    website: "https://www.google.com/recaptcha/",
    patterns: {
      scripts: [r`google\.com/recaptcha|gstatic\.com/recaptcha`],
      resources: [r`google\.com/recaptcha|gstatic\.com/recaptcha`],
      html: [r`recaptcha/api\.js`],
      classes: [r`^g-recaptcha(?:$|[-_])`],
    },
  },
  {
    name: "hCaptcha",
    category: "JavaScript frameworks y librerías",
    website: "https://www.hcaptcha.com",
    patterns: {
      scripts: [r`hcaptcha\.com|js\.hcaptcha\.com`],
      resources: [r`hcaptcha\.com`],
      classes: [r`^h-captcha(?:$|[-_])`],
      js: [r`hcaptcha\.(?:render|execute|reset)\(`],
    },
  },
  {
    name: "Cloudflare Turnstile",
    category: "JavaScript frameworks y librerías",
    website: "https://www.cloudflare.com/products/turnstile/",
    patterns: {
      scripts: [r`challenges\.cloudflare\.com/turnstile`],
      resources: [r`challenges\.cloudflare\.com/turnstile`],
      classes: [r`^cf-turnstile(?:$|[-_])`],
      js: [r`turnstile\.(?:render|execute|reset)\(`],
    },
  },
  {
    name: "Jetpack",
    category: "Reverse proxy / CDN",
    website: "https://jetpack.com",
    implies: ["WordPress"],
    patterns: {
      scripts: [r`jetpack\.files\.wordpress\.com`],
      resources: [
        r`i[0-9]\.wp\.com/|jetpack\.files\.wordpress\.com|stats\.wp\.com/`,
      ],
    },
  },
  {
    name: "Cloudflare R2",
    category: "Reverse proxy / CDN",
    website: "https://www.cloudflare.com/developer-platform/r2/",
    patterns: {
      resources: [
        r`pub-[a-z0-9]+\.r2\.dev|\.r2\.cloudflarestorage\.com`,
      ],
    },
  },
  {
    name: "Google Cloud Storage",
    category: "Hosting / PaaS",
    website: "https://cloud.google.com/storage",
    patterns: {
      resources: [
        r`storage\.googleapis\.com|storage\.cloud\.google\.com`,
      ],
    },
  },
  {
    name: "Firebase Storage",
    category: "Hosting / PaaS",
    website: "https://firebase.google.com/docs/storage",
    patterns: {
      resources: [r`firebasestorage\.googleapis\.com`],
    },
  },
  {
    name: "DigitalOcean Spaces",
    category: "Hosting / PaaS",
    website: "https://www.digitalocean.com/products/spaces",
    patterns: {
      resources: [r`\.digitaloceanspaces\.com|digitaloceanspaces\.com`],
    },
  },
  {
    name: "Framer",
    category: "CMS",
    website: "https://www.framer.com",
    patterns: {
      meta: { generator: r`Framer(?:\s+(\d+(?:\.\d+)*))?` },
      scripts: [r`framerusercontent\.com|framer\.com/m/|framer\.com/scripts/`],
      resources: [r`framerusercontent\.com/`],
      html: [r`data-framer-name|__framer|framer-styles/`],
    },
  },
  {
    name: "MediaWiki",
    category: "CMS",
    website: "https://www.mediawiki.org",
    implies: ["PHP"],
    patterns: {
      meta: { generator: r`MediaWiki\s*(\d+(?:\.\d+)*)?` },
      html: [r`mw-parser-output|mw-content-text|wgPageName|mw-head\b`],
      scripts: [r`/load\.php\?[^"']*modules=|mediawiki\.js`],
    },
  },
  {
    name: "Tilda",
    category: "CMS",
    website: "https://tilda.cc",
    patterns: {
      scripts: [r`tildacdn\.com|tilda\.ws|tilda\.cc`],
      resources: [r`tildacdn\.com/`],
      html: [r`tilda-blocks|tilda-cdn|tilda-block`],
    },
  },
  {
    name: "Weebly",
    category: "CMS",
    website: "https://www.weebly.com",
    patterns: {
      scripts: [r`editmysite\.com|weebly\.com/|weeblycloud\.com`],
      resources: [r`editmysite\.com|weebly\.com/`],
      html: [r`wsite-|data-weebly`],
    },
  },
  {
    name: "OneTrust",
    category: "Analytics y marketing",
    website: "https://www.onetrust.com",
    patterns: {
      scripts: [r`cdn\.cookielaw\.org|onetrust\.com`],
      resources: [r`cdn\.cookielaw\.org|onetrust\.com`],
      js: [r`OneTrust\.|Optanon(?:Wrapper|AlertBox)?\b`],
    },
  },
  {
    name: "Cookiebot",
    category: "Analytics y marketing",
    website: "https://www.cookiebot.com",
    patterns: {
      scripts: [r`consent\.cookiebot\.com|cdn\.cookiebot\.com`],
      resources: [r`consent\.cookiebot\.com|cdn\.cookiebot\.com`],
      js: [r`Cookiebot\b`],
    },
  },
  {
    name: "Osano",
    category: "Analytics y marketing",
    website: "https://www.osano.com",
    patterns: {
      scripts: [r`cmp\.osano\.com|osano\.com/`],
      resources: [r`cmp\.osano\.com`],
    },
  },
  {
    name: "CookieYes",
    category: "Analytics y marketing",
    website: "https://www.cookieyes.com",
    patterns: {
      scripts: [r`cdn-cookieyes\.com|cookieyes\.com`],
      resources: [r`cdn-cookieyes\.com`],
    },
  },
  {
    name: "Brevo",
    category: "Analytics y marketing",
    website: "https://www.brevo.com",
    patterns: {
      scripts: [r`sibforms\.com|brevo\.com/|sendinblue\.com`],
      resources: [r`sibforms\.com|brevo\.com/`],
    },
  },
  {
    name: "MailerLite",
    category: "Analytics y marketing",
    website: "https://www.mailerlite.com",
    patterns: {
      scripts: [r`mailerlite\.com|mlcdn\.com`],
      resources: [r`mlcdn\.com|mailerlite\.com/`],
    },
  },
  {
    name: "ActiveCampaign",
    category: "Analytics y marketing",
    website: "https://www.activecampaign.com",
    patterns: {
      scripts: [r`trackcmp\.net|activehosted\.com`],
      resources: [r`trackcmp\.net|activehosted\.com`],
    },
  },
  {
    name: "Duda",
    category: "CMS",
    website: "https://www.duda.co",
    patterns: {
      scripts: [r`duda\.co|dudamobile\.com|multiscreensite\.com`],
      resources: [r`duda\.co/|multiscreensite\.com`],
      html: [r`dmRoot|duda-|data-duda`],
    },
  },
];
