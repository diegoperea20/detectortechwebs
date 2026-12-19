import { describe, expect, it } from "vitest";
import { detectLocaleFromAcceptLanguage, getDictionary } from "./i18n";

describe("detectLocaleFromAcceptLanguage", () => {
  it("usa español cuando el idioma principal es español", () => {
    expect(detectLocaleFromAcceptLanguage("es")).toBe("es");
    expect(detectLocaleFromAcceptLanguage("es-ES,es;q=0.9,en;q=0.8")).toBe(
      "es",
    );
    expect(detectLocaleFromAcceptLanguage("ES-mx")).toBe("es");
  });

  it("usa inglés para inglés y para cualquier otro idioma", () => {
    expect(detectLocaleFromAcceptLanguage("en-US,en;q=0.9")).toBe("en");
    expect(detectLocaleFromAcceptLanguage("fr-FR,fr;q=0.9,en;q=0.8")).toBe(
      "en",
    );
    expect(detectLocaleFromAcceptLanguage("de")).toBe("en");
    expect(detectLocaleFromAcceptLanguage(null)).toBe("en");
    expect(detectLocaleFromAcceptLanguage("")).toBe("en");
  });
});

describe("getDictionary", () => {
  it("devuelve textos en el idioma solicitado", () => {
    expect(getDictionary("es").analyzer.submit).toBe("Analizar");
    expect(getDictionary("en").analyzer.submit).toBe("Analyze");
    expect(getDictionary("es").categoryLabels["Lenguajes de programación"]).toBe(
      "Lenguajes de programación",
    );
    expect(getDictionary("en").categoryLabels["Lenguajes de programación"]).toBe(
      "Programming languages",
    );
  });
});
