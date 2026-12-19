import { afterEach, describe, expect, it, vi } from "vitest";
import { collectAssets, isAcceptableAssetContentType, selectAssetUrls } from "./asset-fetcher";
import type { LookupFn } from "@/lib/security/ssrf";

const publicLookup: LookupFn = async () => [
  { address: "93.184.216.34", family: 4 },
];

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("selectAssetUrls", () => {
  it("prioriza el mismo origen, deduplica y omite trackers conocidos", () => {
    const selected = selectAssetUrls(
      [
        "https://cdn.example.net/analytics.js",
        "https://example.com/assets/main.js",
        "https://example.com/assets/main.js",
        "https://www.googletagmanager.com/gtm.js",
        "https://example.com/assets/other.js",
      ],
      "https://example.com/",
      "js",
      2,
    );

    expect(selected).toEqual([
      "https://example.com/assets/main.js",
      "https://example.com/assets/other.js",
    ]);
  });
});

describe("isAcceptableAssetContentType", () => {
  it("acepta CSS/JS y rechaza páginas HTML de error", () => {
    expect(isAcceptableAssetContentType("text/css; charset=utf-8", "css")).toBe(
      true,
    );
    expect(isAcceptableAssetContentType("text/html", "css")).toBe(false);
    expect(
      isAcceptableAssetContentType("application/javascript", "js"),
    ).toBe(true);
    expect(isAcceptableAssetContentType("text/javascript", "js")).toBe(true);
    expect(isAcceptableAssetContentType("text/html", "js")).toBe(false);
    expect(isAcceptableAssetContentType(null, "css")).toBe(true);
  });
});

describe("collectAssets", () => {
  it("descarga CSS y JS acotados, ignora fallos y bloquea URLs privadas", async () => {
    const fetchMock = vi.fn(
      async (input: RequestInfo | URL): Promise<Response> => {
        const url = String(input);

        if (url.endsWith("/app.css")) {
          return new Response(
            "/*! tailwindcss v4.3.5 */\n.x { --tw-ring-color: red; }",
            {
              status: 200,
              headers: { "content-type": "text/css; charset=utf-8" },
            },
          );
        }
        if (url.endsWith("/broken.css")) {
          return new Response("<html>Error</html>", {
            status: 200,
            headers: { "content-type": "text/html" },
          });
        }
        if (url.endsWith("/app.js")) {
          return new Response("window.__APP__ = true;", {
            status: 200,
            headers: { "content-type": "application/javascript" },
          });
        }
        return new Response("", { status: 404 });
      },
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await collectAssets({
      stylesheets: [
        "https://example.com/app.css",
        "https://example.com/broken.css",
        "http://127.0.0.1/private.css",
      ],
      sourceScripts: [
        "https://example.com/app.js",
        "https://example.com/missing.js",
        "https://www.googletagmanager.com/gtm.js",
      ],
      baseUrl: "https://example.com/",
      lookupFn: publicLookup,
    });

    expect(result).toMatchObject({ fetchedCss: 1, fetchedJs: 1 });
    expect(result.css).toContain("tailwindcss v4.3.5");
    expect(result.js).toContain("__APP__");

    const calledUrls = fetchMock.mock.calls.map(([input]) => String(input));
    expect(calledUrls).toEqual(
      expect.arrayContaining([
        "https://example.com/app.css",
        "https://example.com/broken.css",
        "https://example.com/app.js",
        "https://example.com/missing.js",
      ]),
    );
    expect(calledUrls).not.toContain("http://127.0.0.1/private.css");
    expect(calledUrls).not.toContain(
      "https://www.googletagmanager.com/gtm.js",
    );
  });
});
