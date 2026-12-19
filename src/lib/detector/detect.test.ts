import { describe, expect, it } from "vitest";
import { detectTechnologies } from "./detect";
import {
  extractCssResourceUrls,
  extractFeatures,
  extractLinkHeaderUrls,
} from "./extract";
import type { DetectionInput, DetectedTechnology, Rule } from "./types";

function makeInput(overrides: Partial<DetectionInput> = {}): DetectionInput {
  return {
    url: "https://example.com/",
    headers: {},
    cookies: [],
    html: "",
    scripts: [],
    meta: {},
    js: "",
    ...overrides,
  };
}

function find(
  technologies: DetectedTechnology[],
  name: string,
): DetectedTechnology | undefined {
  return technologies.find((technology) => technology.name === name);
}

describe("detectTechnologies", () => {
  it("detecta WordPress con versión y deduce PHP", () => {
    const technologies = detectTechnologies(
      makeInput({
        headers: {
          "x-powered-by": "PHP/8.2.1",
          link: '<https://example.com/wp-json/>; rel="https://api.w.org/"',
        },
        html: [
          "<html><head>",
          '<meta name="generator" content="WordPress 6.4.3">',
          '<link rel="stylesheet" href="/wp-content/themes/twentytwentyfour/style.css">',
          "</head></html>",
        ].join(""),
        meta: { generator: "WordPress 6.4.3" },
        scripts: [
          "https://example.com/wp-includes/js/wp-emoji-release.min.js",
        ],
        cookies: ["wordpress_test_cookie=WP%20Cookie%20check; path=/"],
      }),
    );

    expect(find(technologies, "WordPress")).toMatchObject({
      category: "CMS",
      version: "6.4.3",
      confidence: 100,
    });
    expect(find(technologies, "PHP")).toMatchObject({
      category: "Lenguajes de programación",
      version: "8.2.1",
    });
  });

  it("detecta Next.js y aplica implies React + Node.js, además de Vercel", () => {
    const technologies = detectTechnologies(
      makeInput({
        headers: {
          "x-powered-by": "Next.js",
          "x-nextjs-cache": "HIT",
          "x-vercel-id": "iad1::abc123",
        },
        html: '<div id="__next"></div><script>window.__NEXT_DATA__ = {};</script>',
        scripts: [
          "https://example.com/_next/static/chunks/main-abc123.js",
        ],
        js: "window.__NEXT_DATA__ = {};",
      }),
    );

    expect(find(technologies, "Next.js")).toMatchObject({
      category: "Web frameworks",
      confidence: 100,
    });
    expect(find(technologies, "React")).toMatchObject({
      category: "JavaScript frameworks y librerías",
    });
    expect(find(technologies, "Node.js")).toMatchObject({
      category: "Lenguajes de programación",
      confidence: 50,
    });
    expect(find(technologies, "Vercel")).toMatchObject({
      category: "Hosting / PaaS",
    });
  });

  it("detecta Laravel por cookie y deduce PHP", () => {
    const technologies = detectTechnologies(
      makeInput({
        cookies: ["laravel_session=abc123; path=/; httponly"],
        html: "<html><body>laravel</body></html>",
      }),
    );

    expect(find(technologies, "Laravel")?.confidence).toBe(100);
    expect(find(technologies, "PHP")).toMatchObject({ confidence: 50 });
  });

  it("detecta Nuxt y deduce Vue.js y Node.js", () => {
    const technologies = detectTechnologies(
      makeInput({
        html: '<div id="__nuxt"></div><script>window.__NUXT__ = {};</script>',
        scripts: ["https://example.com/_nuxt/entry.abc.js"],
      }),
    );

    expect(find(technologies, "Nuxt")?.confidence).toBe(100);
    expect(find(technologies, "Vue.js")?.confidence).toBeGreaterThan(0);
    expect(find(technologies, "Node.js")?.confidence).toBeGreaterThan(0);
  });

  it("extrae la versión del primer grupo de captura y limita la confianza a 100", () => {
    const rules: Rule[] = [
      {
        name: "DemoTech",
        category: "Web server",
        patterns: {
          headers: { server: String.raw`Demo/(\d+\.\d+\.\d+)` },
          html: ["demo-widget"],
          js: ["DemoWidget"],
          cookies: ["demo_session"],
        },
      },
    ];

    const [technology] = detectTechnologies(
      makeInput({
        headers: { server: "Demo/2.5.1" },
        html: "<div class=\"demo-widget\"></div>",
        js: "window.DemoWidget = {};",
        cookies: ["demo_session=xyz; path=/"],
      }),
      rules,
    );

    expect(technology).toMatchObject({
      name: "DemoTech",
      version: "2.5.1",
      confidence: 100,
    });
  });

  it("no devuelve tecnologías cuando no hay coincidencias", () => {
    const technologies = detectTechnologies(
      makeInput({ html: "<html><body>Hola mundo</body></html>" }),
      [],
    );
    expect(technologies).toEqual([]);
  });

  it("ordena por categoría canónica, confianza y nombre", () => {
    const rules: Rule[] = [
      {
        name: "Zeta CMS",
        category: "CMS",
        patterns: { html: ["zeta"] },
      },
      {
        name: "Alfa Server",
        category: "Web server",
        patterns: { html: ["alfa"], js: ["alfa"] },
      },
      {
        name: "Beta Server",
        category: "Web server",
        patterns: { html: ["alfa"] },
      },
    ];

    const technologies = detectTechnologies(
      makeInput({ html: "alfa zeta", js: "alfa" }),
      rules,
    );

    expect(technologies.map((technology) => technology.name)).toEqual([
      "Alfa Server",
      "Beta Server",
      "Zeta CMS",
    ]);
  });

  it("evalúa patrones CSS y de clases, capturando la versión del CSS", () => {
    const rules: Rule[] = [
      {
        name: "Demo CSS",
        category: "UI frameworks",
        patterns: {
          css: [String.raw`democss\s+v(\d+(?:\.\d+)*)`, String.raw`--demo-`],
          classes: [String.raw`^demo-(?:grid|flex)$`],
        },
      },
    ];

    const technologies = detectTechnologies(
      makeInput({
        html: '<div class="demo-grid"></div>',
        css: "/*! democss v3.2.1 */ .demo-grid { --demo-gap: 1rem; }",
        classes: ["demo-grid"],
      }),
      rules,
    );

    expect(find(technologies, "Demo CSS")).toMatchObject({
      category: "UI frameworks",
      version: "3.2.1",
      confidence: 100,
    });
  });

  it("detecta un sitio Astro + Tailwind CSS 4 + Vercel sin falsos positivos de clases genéricas", () => {
    const html = [
      '<!doctype html><html lang="es"><head>',
      '<link rel="stylesheet" href="/_astro/BaseLayout.DQsU0xoa.css">',
      "</head><body>",
      '<main class="min-h-screen antialiased">',
      '<div class="btn btn-primary card sm:py-16 lg:grid-cols-[1.05fr_0.95fr] bg-[var(--surface)]">Hola</div>',
      "</main></body></html>",
    ].join("");
    const baseUrl = "https://mic-cam-tested.vercel.app/";
    const features = extractFeatures(html, baseUrl);

    const technologies = detectTechnologies({
      url: baseUrl,
      headers: {
        server: "Vercel",
        "x-vercel-id": "mad1::abc123",
        "x-vercel-cache": "HIT",
      },
      cookies: [],
      html,
      scripts: features.scripts,
      css: [
        "/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */",
        ".flex { display: flex; --tw-ring-color: currentColor; }",
      ].join("\n"),
      classes: features.classes,
      meta: features.meta,
      js: features.inlineScripts,
    });

    expect(find(technologies, "Astro")).toMatchObject({
      category: "Web frameworks",
      confidence: 50,
    });
    expect(find(technologies, "Tailwind CSS")).toMatchObject({
      category: "UI frameworks",
      confidence: 100,
      version: "4.3.5",
    });
    expect(find(technologies, "Vercel")).toMatchObject({
      category: "Hosting / PaaS",
      confidence: 100,
    });
    // `btn-primary` y `card` son clases propias del sitio, no de Bootstrap
    // ni DaisyUI: no deben provocar detecciones espurias.
    expect(find(technologies, "Bootstrap")).toBeUndefined();
    expect(find(technologies, "DaisyUI")).toBeUndefined();
  });

  it("detecta Tailwind CSS solo por clases cuando el CSS no está disponible", () => {
    const technologies = detectTechnologies(
      makeInput({
        html: '<div class="sm:py-16 lg:grid-cols-[1fr_2fr] bg-[var(--surface)]"></div>',
        classes: ["sm:py-16", "lg:grid-cols-[1fr_2fr]", "bg-[var(--surface)]"],
      }),
    );

    expect(find(technologies, "Tailwind CSS")?.confidence).toBeGreaterThanOrEqual(
      50,
    );
    // Clases genéricas de accesibilidad no deben bastar.
    const generic = detectTechnologies(
      makeInput({
        html: '<button class="sr-only">Oculto</button>',
        classes: ["sr-only"],
      }),
    );
    expect(find(generic, "Tailwind CSS")).toBeUndefined();
  });

  it("detecta tecnologías por URLs de recursos: iframes, imágenes y CSS", () => {
    const technologies = detectTechnologies(
      makeInput({
        resources: [
          "https://www.youtube.com/embed/dQw4w9WgXcQ",
          "https://res.cloudinary.com/demo/image/upload/sample.jpg",
          "https://fonts.googleapis.com/css2?family=Inter",
        ],
      }),
    );

    expect(find(technologies, "YouTube Embed")?.confidence).toBe(50);
    expect(find(technologies, "Cloudinary")?.confidence).toBe(50);
    expect(find(technologies, "Google Fonts")?.confidence).toBe(50);
  });

  it("evalúa patrones de recursos y CSS de forma independiente", () => {
    const rules: Rule[] = [
      {
        name: "CDN Demo",
        category: "Reverse proxy / CDN",
        patterns: {
          resources: [String.raw`cdn\.demo\.net/`],
        },
      },
      {
        name: "Fuente Demo",
        category: "Font scripts",
        patterns: {
          css: [String.raw`@font-face[\s\S]*?demo-font`],
        },
      },
    ];

    const technologies = detectTechnologies(
      makeInput({
        resources: ["https://cdn.demo.net/app.js"],
        css: "@font-face { font-family: 'demo-font'; }",
      }),
      rules,
    );

    expect(find(technologies, "CDN Demo")?.confidence).toBe(50);
    expect(find(technologies, "Fuente Demo")?.confidence).toBe(50);
  });

  it("no confunde clases con prefijo o sufijo con Prism.js", () => {
    const falsePositive = detectTechnologies(
      makeInput({
        classes: [
          "sprite",
          "svg-language-icon",
          "wp-block-wporg-language-suggest",
        ],
      }),
    );
    expect(find(falsePositive, "Prism.js")).toBeUndefined();

    const realMatch = detectTechnologies(
      makeInput({ classes: ["language-js"] }),
    );
    expect(find(realMatch, "Prism.js")?.confidence).toBe(50);
  });
});

describe("extractFeatures", () => {
  it("extrae meta tags, URLs resueltas y scripts inline, ignorando comentarios", () => {
    const html = [
      "<!-- <meta name=\"generator\" content=\"Falso\"> -->",
      '<meta name="generator" content="WordPress 6.5">',
      '<meta property="og:title" content="Hola &amp; adiós">',
      '<script src="/_next/static/chunks/main.js"></script>',
      "<script>window.__NEXT_DATA__ = {};</script>",
      '<link rel="stylesheet" href="https://cdn.example.com/app.css">',
      '<script src="data:text/javascript,void(0)"></script>',
    ].join("");

    const features = extractFeatures(html, "https://example.com/blog/");

    expect(features.meta.generator).toBe("WordPress 6.5");
    expect(features.meta["og:title"]).toBe("Hola & adiós");
    expect(features.scripts).toContain(
      "https://example.com/_next/static/chunks/main.js",
    );
    expect(features.scripts).toContain("https://cdn.example.com/app.css");
    expect(features.scripts).not.toContain("data:text/javascript,void(0)");
    expect(features.inlineScripts).toContain("__NEXT_DATA__");
  });

  it("separa hojas de estilo, scripts externos, CSS inline y clases del HTML", () => {
    const html = [
      "<html><head>",
      '<style>.hero { color: red; --brand: #fff; }</style>',
      '<link rel="preload" as="style" href="/assets/app.css">',
      '<link rel="modulepreload" href="/assets/chunk.mjs">',
      '<link rel="preconnect" href="https://cdn.example.net">',
      '<script src="/assets/main.js"></script>',
      "<script>const fake = '<link rel=\"stylesheet\" href=\"/no-existe.css\">';</script>",
      "</head><body>",
      '<div class="btn btn-primary card sm:py-16 bg-[var(--surface)]" data-astro-cid-xyz>Hola</div>',
      "</body></html>",
    ].join("");

    const features = extractFeatures(html, "https://example.com/");

    expect(features.stylesheets).toEqual([
      "https://example.com/assets/app.css",
    ]);
    expect(features.sourceScripts).toEqual([
      "https://example.com/assets/main.js",
      "https://example.com/assets/chunk.mjs",
    ]);
    expect(features.scripts).not.toContain("https://example.com/no-existe.css");
    expect(features.inlineStyles).toContain("--brand: #fff");
    expect(features.classes).toEqual(
      expect.arrayContaining([
        "btn",
        "btn-primary",
        "card",
        "sm:py-16",
        "bg-[var(--surface)]",
      ]),
    );
  });

  it("extrae recursos de imágenes, iframes, medios, CSS inline y meta tags", () => {
    const html = [
      "<html><head>",
      '<meta property="og:image" content="/social.png">',
      "</head><body>",
      '<img src="/img/hero.jpg" srcset="/img/hero-400.jpg 400w, /img/hero-800.jpg 800w" alt="">',
      '<img data-src="/img/lazy.jpg">',
      '<iframe src="https://www.youtube.com/embed/abc123"></iframe>',
      '<video poster="/media/poster.jpg"><source src="/media/video.mp4"></video>',
      '<div style="background-image: url(\'/img/bg.jpg\')"></div>',
      "<script>const fake = '<img src=\"/img/fake.jpg\">';</script>",
      "<style>.hero { background: url(/fonts/hero.woff2); }</style>",
      "</body></html>",
    ].join("");

    const features = extractFeatures(html, "https://example.com/page/");

    expect(features.resources).toEqual(
      expect.arrayContaining([
        "https://example.com/img/hero.jpg",
        "https://example.com/img/hero-400.jpg",
        "https://example.com/img/hero-800.jpg",
        "https://example.com/img/lazy.jpg",
        "https://www.youtube.com/embed/abc123",
        "https://example.com/media/poster.jpg",
        "https://example.com/media/video.mp4",
        "https://example.com/img/bg.jpg",
        "https://example.com/social.png",
        "https://example.com/fonts/hero.woff2",
      ]),
    );
    expect(features.resources).not.toContain(
      "https://example.com/img/fake.jpg",
    );
  });
});

describe("extractCssResourceUrls y extractLinkHeaderUrls", () => {
  it("resuelve url(), @import y descarta data URIs", () => {
    const css = [
      "@import \"theme.css\";",
      ".a { background: url('/img/a.png'); }",
      ".b { src: url(data:font/woff2;base64,AAAA) format('woff2'); }",
      ".c { background: url(https://cdn.example.net/b.webp); }",
    ].join("\n");

    expect(extractCssResourceUrls(css, "https://example.com/assets/app.css")).toEqual(
      [
        "https://example.com/img/a.png",
        "https://cdn.example.net/b.webp",
        "https://example.com/assets/theme.css",
      ],
    );
  });

  it("extrae URLs de la cabecera Link", () => {
    const header =
      '</assets/app.css>; rel=preload; as=style, <https://fonts.example.com/font.woff2>; rel=preload; as=font';

    expect(extractLinkHeaderUrls(header, "https://example.com/")).toEqual([
      "https://example.com/assets/app.css",
      "https://fonts.example.com/font.woff2",
    ]);
  });
});
