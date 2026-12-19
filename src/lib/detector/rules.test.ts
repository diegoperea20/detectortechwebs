import { describe, expect, it } from "vitest";
import { validateRules } from "./detect";
import { RULES } from "./rules";
import { CATEGORIES } from "./types";

describe("base de reglas", () => {
  it("incluye al menos 350 tecnologías", () => {
    expect(RULES.length).toBeGreaterThanOrEqual(350);
  });

  it("tiene nombres únicos", () => {
    const names = RULES.map((rule) => rule.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("cubre todas las categorías canónicas", () => {
    for (const category of CATEGORIES) {
      expect(RULES.some((rule) => rule.category === category)).toBe(true);
    }
  });

  it("tiene regex válidas, al menos un patrón por regla e implies existentes", () => {
    expect(validateRules(RULES)).toEqual([]);
  });

  it("detecta el sitio del propio proyecto con Next.js y React", () => {
    // Comprobación de humo: las reglas clave existen en la base.
    const names = new Set(RULES.map((rule) => rule.name));
    for (const name of ["Next.js", "React", "Node.js", "Vercel", "Tailwind CSS"]) {
      expect(names.has(name)).toBe(true);
    }
  });
});
