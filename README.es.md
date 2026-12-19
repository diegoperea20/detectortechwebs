# detectortechwebs

Detector de tecnologías web. Pegas una URL y la app identifica el stack con el que está construido el sitio: servidor web, CDN, lenguajes, frameworks, librerías JavaScript, UI, fuentes, CMS, analytics y hosting/PaaS.


<p align="center">
  <img src="README-images/home.jpg" alt="Step1">
</p>


## Stack

- [Next.js 16.5.3](https://nextjs.org) (App Router, Route Handler en runtime Node.js)
- [React 19](https://react.dev) y TypeScript estricto
- [Tailwind CSS 4](https://tailwindcss.com)
- [Zod](https://zod.dev) para validar el cuerpo de la petición
- [Vitest](https://vitest.dev) para tests unitarios

## Instalación y ejecución

Requisitos: Node.js 20.9 o superior (probado con Node 24) y npm.

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

### Scripts

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción |
| `npm start` | Sirve la compilación de producción |
| `npm run lint` | ESLint |
| `npm test` | Ejecuta los tests una vez |
| `npm run test:watch` | Tests en modo vigilancia |

## Uso de la API

`POST /api/analyze`

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"url":"vercel.com"}'
```

Respuesta correcta (`200`):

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
    "message": "El dominio resuelve a una IP privada o reservada."
  }
}
```

Códigos de error: `INVALID_BODY`, `INVALID_URL`, `UNSUPPORTED_PROTOCOL`, `BLOCKED_CREDENTIALS`, `BLOCKED_PORT`, `BLOCKED_HOST`, `BLOCKED_IP`, `DNS_LOOKUP_FAILED`, `TOO_MANY_REDIRECTS`, `RATE_LIMITED`, `TIMEOUT`, `SITE_BLOCKED` (con `error.status` del sitio) y `FETCH_FAILED`.

## Estructura del proyecto

```text
src/
  app/
    api/analyze/route.ts     # Route Handler POST (runtime nodejs)
    layout.tsx               # Metadatos SEO, fuentes y script de tema
    page.tsx                 # Server Component: header, hero, features, footer
    globals.css              # Tailwind 4 + variables de tema claro/oscuro
  components/
    analyzer.tsx             # Client Component: formulario, carga, errores
    analysis-results.tsx     # Resumen, grupos y copiar JSON
    technology-card.tsx      # Tarjeta de tecnología
    locale-provider.tsx      # Contexto de idioma para componentes cliente
    theme-toggle.tsx         # Toggle manual de tema
    site-header.tsx / site-footer.tsx / icons.tsx
  lib/
    detector/
      types.ts               # Categorías, Rule, DetectionInput, resultado
      rules.ts               # Base de firmas declarativas
      detect.ts              # Motor: regex, versión, confianza, implies
      extract.ts             # Extracción de meta, estilos, scripts, recursos, clases y URLs
    security/
      errors.ts              # SecurityError tipado
      ssrf.ts                # Normalización, IPs privadas, DNS
      safe-fetch.ts          # Fetch con redirecciones manuales revalidadas
      rate-limit.ts          # Ventana deslizante en memoria
    cache/
      analysis-cache.ts      # Caché TTL 1 h (intercambiable por Redis)
    http/
      asset-fetcher.ts       # Descarga acotada de CSS/JS con fail-open
      read-body.ts           # Lectura con límite de 2 MB y charset
    types.ts                 # AnalyzeResult y ApiErrorBody
    i18n.ts                  # Diccionarios es/en y detección por Accept-Language
vitest.config.mts
```

## Añadir tecnologías

Edita `src/lib/detector/rules.ts` y añade una regla:

```ts
{
  name: "MiTecnologia",
  category: "Web frameworks",
  website: "https://ejemplo.com",
  implies: ["Node.js"],
  patterns: {
    headers: { "x-powered-by": String.raw`MiTecnologia(?:/(\d+(?:\.\d+)*))?` },
    html: [String.raw`mi-tecnologia`],
    scripts: [String.raw`/mi-tecnologia\.js`],
    resources: [String.raw`cdn\.mi-tecnologia\.com/`],
    css: [String.raw`--mi-tecnologia-`],
    classes: [String.raw`^mi-tecnologia-[a-z0-9-]+$`],
    js: [String.raw`MiTecnologia\.init\(`],
  },
}
```

Convenciones:

- Todos los patrones son expresiones regulares sin flags (se compilan con `i`).
- El **primer grupo de captura** se interpreta como versión. Usa grupos no capturantes `(?:...)` para agrupar sin capturar.
- `headers` usa nombres en minúsculas y evalúa el valor de la cabecera.
- `meta` usa el nombre/propiedad en minúsculas y evalúa el `content`.
- `scripts` incluye tanto `<script src>` como `<link href>` (URLs de recursos).
- `resources` evalúa URLs de imágenes (`src`, `srcset`, `data-src`), iframes, vídeo/audio/póster, `style="...url()"`, recursos `url()`/`@import` del CSS y la cabecera `Link`. No implica descargar esos recursos.
- `css` evalúa el CSS inline y el de las hojas de estilo externas descargadas.
- `classes` evalúa cada token de `class` del HTML por separado (útil para frameworks utilitarios, pero conviene usar clases poco genéricas).
- `js` evalúa el contenido de scripts inline y externos descargados. Evita patrones cortos o genéricos como `zE\(` o `L\.map\(`: con la bandera `i` pueden coincidir con código minificado de cualquier librería.
- Cada patrón coincidente suma 50 puntos de confianza, con máximo de 100.
- Las tecnologías deducidas con `implies` reciben confianza 50 si no se detectan directamente.

Los tests de `rules.test.ts` validan que las regex compilen, que no haya nombres duplicados y que todos los `implies` apunten a reglas existentes.

## Seguridad

- Solo se permiten URLs `http` y `https`, sin usuario/contraseña y en puertos 80 o 443.
- Se bloquean `localhost`, `*.localhost`, `*.local`, `*.internal`, `metadata.google.internal` y equivalentes.
- Se bloquean IPs de `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `169.254.0.0/16`, `0.0.0.0/8`, `100.64.0.0/10`, rangos de documentación/benchmarking, multicast/reservadas, `::1`, `fc00::/7`, `fe80::/10`, `fec0::/10`, IPv4-mapped y otras formas reservadas.
- Antes de cada petición se resuelve el DNS y se exige que **todas** las IPs devueltas sean públicas. Esto se aplica también a cada hoja de estilo y script externo descargado.
- Las redirecciones se siguen manualmente (máximo 5) y se revalida cada URL destino, tanto en la página principal como en sus activos.
- Timeout de 8 segundos para la página principal, 2,5 segundos por activo en paralelo, máximo 2 MB de HTML, hasta 5 CSS + 5 JS externos, 350 KB por activo y cuerpo de entrada limitado a 4 KB.
- Los activos con contenido no textual, páginas HTML de error, respuestas no 2xx o errores de red/SSRF se descartan silenciosamente (fail-open).
- Rate limit en memoria: 20 peticiones por minuto e IP.


## Tests

```bash
npm test
```

Incluyen:

- Motor de detección con HTML, cabeceras, cookies, scripts, recursos, CSS y clases de ejemplo (WordPress + PHP, Next.js + React + Node.js + Vercel, Laravel, Nuxt, Astro + Tailwind CSS 4 + Vercel, versiones, límite de confianza y orden).
- Extracción separada de hojas de estilo, scripts externos, CSS inline, tokens de clase, imágenes, `srcset`, iframes, medios, recursos CSS y cabecera `Link`, ignorando etiquetas dentro de scripts, estilos o comentarios.
- Descargador de activos: prioridad de mismo origen, límites, omisión de trackers, rechazo de contenido HTML y bloqueo SSRF de activos privados.
- Validación de la base de reglas (mínimo 350 tecnologías, categorías, regex, `implies`).
- Detección automática de idioma (`Accept-Language`): español para `es`/`es-*` e inglés para el resto.
- Validador SSRF (normalización, protocolos, credenciales, puertos, localhost, rangos IPv4/IPv6, DNS simulado).
- Rate limiting y caché TTL.

## Limitaciones conocidas

- **SPA renderizadas solo en cliente**: si el HTML inicial está vacío y las tecnologías solo aparecen tras ejecutar JavaScript, no se detectarán. No se usa un navegador headless.
- **Activos enlazados dinámicamente**: solo se inspeccionan las primeras 5 hojas de estilo y 5 scripts enlazados en el HTML inicial (priorizando el mismo origen) y se omiten scripts de trackers conocidos. Imports dinámicos, CSS inyectado por JS o `@import` dentro de CSS no se descargan (aunque su URL sí se inspecciona como recurso). Los recursos de imagen, iframe, vídeo y audio solo se analizan por su URL, no por su contenido.
- **Sitios que bloquean bots**: protecciones como Cloudflare, captchas o WAFs pueden devolver `403`, `429` o páginas de desafío. En ese caso la API responde `SITE_BLOCKED`.
- **Sin navegación multi-página**: solo se analiza la URL indicada y su respuesta final tras redirecciones.
- **DNS rebinding residual**: se valida la IP resuelta antes de cada petición, pero `fetch` vuelve a resolver el nombre al conectar. Un atacante con control de DNS y TTL muy bajo podría intentar cambiar la respuesta entre ambos pasos. Para un aislamiento estricto haría falta un dispatcher con la IP fijada.
- **Falsos positivos/negativos**: las firmas son heurísticas; cabeceras ausentes, ofuscadas o falsificadas, bundles minificados o menciones en el contenido pueden afectar al resultado.
- **Caché y rate limit por instancia**: en entornos serverless no son globales.
- **Límites**: 8 segundos de timeout para la página (más hasta 2,5 s de activos en paralelo), 2 MB de HTML, hasta 500 URLs de recursos (300 extraídas del HTML, 200 desde CSS y 50 desde la cabecera `Link`, deduplicadas con tope final de 500), 5 redirecciones, 20 análisis/minuto/IP, URLs de hasta 2048 caracteres.
- **Detección de IP del cliente**: detrás de proxies se usan `cf-connecting-ip`, `x-real-ip` o el primer valor de `x-forwarded-for`; si el proxy no los sanea, el rate limit podría eludirse.



### 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author / Autor

**Diego Ivan Perea Montealegre**

- GitHub: [@diegoperea20](https://github.com/diegoperea20)

---

Created by [Diego Ivan Perea Montealegre](https://github.com/diegoperea20)