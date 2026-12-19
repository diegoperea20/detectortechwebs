# detectortechwebs

Web technology detector. Paste a URL and the app identifies the stack the site is built with: web server, CDN, languages, frameworks, JavaScript libraries, UI, fonts, CMS, analytics and hosting/PaaS.


<p align="center">
  <img src="README-images/home.jpg" alt="Step1">
</p>


## Stack

- [Next.js 16.5.3](https://nextjs.org) (App Router, Route Handler on the Node.js runtime)
- [React 19](https://react.dev) and strict TypeScript
- [Tailwind CSS 4](https://tailwindcss.com)
- [Zod](https://zod.dev) to validate the request body
- [Vitest](https://vitest.dev) for unit tests

## Installation and running

Requirements: Node.js 20.9 or higher (tested with Node 24) and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serves the production build |
| `npm run lint` | ESLint |
| `npm test` | Runs the tests once |
| `npm run test:watch` | Tests in watch mode |

## API usage

`POST /api/analyze`

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"url":"vercel.com"}'
```

Successful response (`200`):

```json
{
  "url": "https://vercel.com/",
  "finalUrl": "https://vercel.com/",
  "status": 200,
  "responseTimeMs": 412,
  "technologies": [
    {
      "name": "Next.js",
      "category": "Web frameworks",
      "confidence": 100,
      "version": "15.1.0",
      "website": "https://nextjs.org"
    }
  ]
}
```

Error (`4xx`/`5xx`):

```json
{
  "error": {
    "code": "BLOCKED_IP",
    "message": "The domain resolves to a private or reserved IP."
  }
}
```

Error codes: `INVALID_BODY`, `INVALID_URL`, `UNSUPPORTED_PROTOCOL`, `BLOCKED_CREDENTIALS`, `BLOCKED_PORT`, `BLOCKED_HOST`, `BLOCKED_IP`, `DNS_LOOKUP_FAILED`, `TOO_MANY_REDIRECTS`, `RATE_LIMITED`, `TIMEOUT`, `SITE_BLOCKED` (with the site's `error.status`) and `FETCH_FAILED`.

## Project structure

```text
src/
  app/
    api/analyze/route.ts     # POST Route Handler (nodejs runtime)
    layout.tsx               # SEO metadata, fonts and theme script
    page.tsx                 # Server Component: header, hero, features, footer
    globals.css              # Tailwind 4 + light/dark theme variables
  components/
    analyzer.tsx             # Client Component: form, loading, errors
    analysis-results.tsx     # Summary, groups and copy JSON
    technology-card.tsx      # Technology card
    locale-provider.tsx      # Language context for client components
    theme-toggle.tsx         # Manual theme toggle
    site-header.tsx / site-footer.tsx / icons.tsx
  lib/
    detector/
      types.ts               # Categories, Rule, DetectionInput, result
      rules.ts               # Declarative signature database
      detect.ts              # Engine: regex, version, confidence, implies
      extract.ts             # Extraction of meta, styles, scripts, resources, classes and URLs
    security/
      errors.ts              # Typed SecurityError
      ssrf.ts                # Normalization, private IPs, DNS
      safe-fetch.ts          # Fetch with manually revalidated redirects
      rate-limit.ts          # In-memory sliding window
    cache/
      analysis-cache.ts      # 1 h TTL cache (swappable for Redis)
    http/
      asset-fetcher.ts       # Bounded CSS/JS download with fail-open
      read-body.ts           # Reading with a 2 MB limit and charset
    types.ts                 # AnalyzeResult and ApiErrorBody
    i18n.ts                  # es/en dictionaries and Accept-Language detection
vitest.config.mts
```

## Adding technologies

Edit `src/lib/detector/rules.ts` and add a rule:

```ts
{
  name: "MyTechnology",
  category: "Web frameworks",
  website: "https://example.com",
  implies: ["Node.js"],
  patterns: {
    headers: { "x-powered-by": String.raw`MyTechnology(?:/(\d+(?:\.\d+)*))?` },
    html: [String.raw`my-technology`],
    scripts: [String.raw`/my-technology\.js`],
    resources: [String.raw`cdn\.my-technology\.com/`],
    css: [String.raw`--my-technology-`],
    classes: [String.raw`^my-technology-[a-z0-9-]+$`],
    js: [String.raw`MyTechnology\.init\(`],
  },
}
```

Conventions:

- All patterns are regular expressions without flags (they are compiled with `i`).
- The **first capture group** is interpreted as the version. Use non-capturing groups `(?:...)` to group without capturing.
- `headers` uses lowercase names and evaluates the header value.
- `meta` uses the lowercase name/property and evaluates the `content`.
- `scripts` includes both `<script src>` and `<link href>` (resource URLs).
- `resources` evaluates URLs of images (`src`, `srcset`, `data-src`), iframes, video/audio/poster, `style="...url()"`, CSS `url()`/`@import` resources and the `Link` header. It does not imply downloading those resources.
- `css` evaluates inline CSS and that of the downloaded external stylesheets.
- `classes` evaluates each `class` token in the HTML separately (useful for utility frameworks, but it is best to use classes that are not too generic).
- `js` evaluates the content of inline and downloaded external scripts. Avoid short or generic patterns such as `zE\(` or `L\.map\(`: with the `i` flag they can match minified code from any library.
- Each matching pattern adds 50 confidence points, up to a maximum of 100.
- Technologies deduced through `implies` receive a confidence of 50 if they are not detected directly.

The tests in `rules.test.ts` validate that the regexes compile, that there are no duplicate names and that all `implies` point to existing rules.

## Security

- Only `http` and `https` URLs are allowed, without username/password and on ports 80 or 443.
- `localhost`, `*.localhost`, `*.local`, `*.internal`, `metadata.google.internal` and equivalents are blocked.
- IPs in `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `169.254.0.0/16`, `0.0.0.0/8`, `100.64.0.0/10`, documentation/benchmarking ranges, multicast/reserved, `::1`, `fc00::/7`, `fe80::/10`, `fec0::/10`, IPv4-mapped and other reserved forms are blocked.
- Before each request, DNS is resolved and **all** returned IPs are required to be public. This also applies to every external stylesheet and script downloaded.
- Redirects are followed manually (maximum 5) and each destination URL is revalidated, both for the main page and for its assets.
- 8-second timeout for the main page, 2.5 seconds per asset in parallel, maximum 2 MB of HTML, up to 5 external CSS + 5 JS files, 350 KB per asset and the input body limited to 4 KB.
- Assets with non-textual content, HTML error pages, non-2xx responses or network/SSRF errors are silently discarded (fail-open).
- In-memory rate limit: 20 requests per minute per IP.


## Tests

```bash
npm test
```

They include:

- Detection engine with sample HTML, headers, cookies, scripts, resources, CSS and classes (WordPress + PHP, Next.js + React + Node.js + Vercel, Laravel, Nuxt, Astro + Tailwind CSS 4 + Vercel, versions, confidence limit and ordering).
- Separate extraction of stylesheets, external scripts, inline CSS, class tokens, images, `srcset`, iframes, media, CSS resources and the `Link` header, ignoring tags inside scripts, styles or comments.
- Asset downloader: same-origin priority, limits, skipping trackers, rejection of HTML content and SSRF blocking of private assets.
- Rule database validation (minimum 350 technologies, categories, regex, `implies`).
- Automatic language detection (`Accept-Language`): Spanish for `es`/`es-*` and English for everything else.
- SSRF validator (normalization, protocols, credentials, ports, localhost, IPv4/IPv6 ranges, simulated DNS).
- Rate limiting and TTL cache.

## Known limitations

- **Client-only rendered SPAs**: if the initial HTML is empty and the technologies only appear after running JavaScript, they will not be detected. A headless browser is not used.
- **Dynamically linked assets**: only the first 5 stylesheets and 5 scripts linked in the initial HTML are inspected (prioritizing same-origin) and scripts from known trackers are skipped. Dynamic imports, CSS injected by JS or `@import` inside CSS are not downloaded (although their URL is inspected as a resource). Image, iframe, video and audio resources are analyzed only by their URL, not by their content.
- **Sites that block bots**: protections such as Cloudflare, captchas or WAFs may return `403`, `429` or challenge pages. In that case the API responds with `SITE_BLOCKED`.
- **No multi-page navigation**: only the given URL and its final response after redirects are analyzed.
- **Residual DNS rebinding**: the resolved IP is validated before each request, but `fetch` resolves the name again when connecting. An attacker with control over DNS and a very low TTL could try to change the response between the two steps. Strict isolation would require a dispatcher with a pinned IP.
- **False positives/negatives**: the signatures are heuristic; missing, obfuscated or spoofed headers, minified bundles or mentions in the content can affect the result.
- **Per-instance cache and rate limit**: in serverless environments they are not global.
- **Limits**: 8-second timeout for the page (plus up to 2.5 s for assets in parallel), 2 MB of HTML, up to 500 resource URLs (300 extracted from the HTML, 200 from CSS and 50 from the `Link` header, deduplicated with a final cap of 500), 5 redirects, 20 analyses/minute/IP, URLs of up to 2048 characters.
- **Client IP detection**: behind proxies, `cf-connecting-ip`, `x-real-ip` or the first value of `x-forwarded-for` are used; if the proxy does not sanitize them, the rate limit could be bypassed.



### 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author / Autor

**Diego Ivan Perea Montealegre**

- GitHub: [@diegoperea20](https://github.com/diegoperea20)

---

Created by [Diego Ivan Perea Montealegre](https://github.com/diegoperea20)