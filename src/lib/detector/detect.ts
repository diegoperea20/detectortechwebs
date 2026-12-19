import { RULES } from "./rules";
import {
  CATEGORIES,
  type Category,
  type DetectionInput,
  type DetectedTechnology,
  type Rule,
} from "./types";

/** Cada patrón coincidente suma 50 puntos; dos o más alcanzan confianza máxima. */
export const CONFIDENCE_PER_MATCH = 50;
export const MAX_CONFIDENCE = 100;
/** Confianza asignada a una tecnología deducida mediante `implies`. */
export const IMPLIED_CONFIDENCE = 50;

interface PatternMatch {
  matched: boolean;
  version?: string;
}

export interface RuleMatchResult {
  confidence: number;
  matchedPatterns: number;
  version?: string;
}

const regexCache = new Map<string, RegExp | null>();

/**
 * Compila un patrón una sola vez y lo cachea. Devuelve `null` si el patrón
 * no es una expresión regular válida (las reglas se validan en los tests).
 */
export function compilePattern(pattern: string): RegExp | null {
  if (regexCache.has(pattern)) {
    return regexCache.get(pattern) ?? null;
  }

  try {
    const regex = new RegExp(pattern, "i");
    regexCache.set(pattern, regex);
    return regex;
  } catch {
    regexCache.set(pattern, null);
    return null;
  }
}

/**
 * Evalúa un patrón contra un texto. El primer grupo de captura, si existe,
 * se interpreta como la versión detectada.
 */
function testPattern(regex: RegExp, value: string): PatternMatch {
  const match = regex.exec(value);
  if (!match) {
    return { matched: false };
  }

  const rawVersion = match[1]?.trim();
  if (!rawVersion) {
    return { matched: true };
  }

  return { matched: true, version: rawVersion.slice(0, 40) };
}

function matchArrayPatterns(
  patterns: string[] | undefined,
  values: string[],
): PatternMatch[] {
  const results: PatternMatch[] = [];

  for (const pattern of patterns ?? []) {
    const regex = compilePattern(pattern);
    if (!regex) {
      continue;
    }

    let result: PatternMatch = { matched: false };
    for (const value of values) {
      result = testPattern(regex, value);
      if (result.matched) {
        break;
      }
    }
    results.push(result);
  }

  return results;
}

/**
 * Evalúa todos los patrones de una regla y calcula su confianza.
 * Cada patrón cuenta como mucho una vez, aunque coincida en varios valores.
 * Las clases se prueban token a token; el CSS descargado se evalúa como un
 * único texto concatenado.
 */
export function matchRule(
  rule: Rule,
  input: DetectionInput,
): RuleMatchResult {
  const results: PatternMatch[] = [];
  const { patterns } = rule;

  for (const [headerName, pattern] of Object.entries(patterns.headers ?? {})) {
    const value = input.headers[headerName.toLowerCase()];
    if (value === undefined) {
      continue;
    }
    const regex = compilePattern(pattern);
    if (regex) {
      results.push(testPattern(regex, value));
    }
  }

  results.push(...matchArrayPatterns(patterns.cookies, input.cookies));

  for (const pattern of patterns.html ?? []) {
    const regex = compilePattern(pattern);
    if (regex) {
      results.push(testPattern(regex, input.html));
    }
  }

  results.push(...matchArrayPatterns(patterns.scripts, input.scripts));
  results.push(...matchArrayPatterns(patterns.resources, input.resources ?? []));

  const css = input.css ?? "";
  for (const pattern of patterns.css ?? []) {
    const regex = compilePattern(pattern);
    if (regex) {
      results.push(testPattern(regex, css));
    }
  }

  results.push(...matchArrayPatterns(patterns.classes, input.classes ?? []));

  for (const [metaName, pattern] of Object.entries(patterns.meta ?? {})) {
    const value = input.meta[metaName.toLowerCase()];
    if (value === undefined) {
      continue;
    }
    const regex = compilePattern(pattern);
    if (regex) {
      results.push(testPattern(regex, value));
    }
  }

  for (const pattern of patterns.js ?? []) {
    const regex = compilePattern(pattern);
    if (regex) {
      results.push(testPattern(regex, input.js));
    }
  }

  results.push(...matchArrayPatterns(patterns.url, [input.url]));

  let confidence = 0;
  let matchedPatterns = 0;
  let version: string | undefined;

  for (const result of results) {
    if (!result.matched) {
      continue;
    }

    matchedPatterns += 1;
    confidence = Math.min(MAX_CONFIDENCE, confidence + CONFIDENCE_PER_MATCH);

    if (!version && result.version) {
      version = result.version;
    }
  }

  return version
    ? { confidence, matchedPatterns, version }
    : { confidence, matchedPatterns };
}

function toTechnology(
  rule: Rule,
  confidence: number,
  version?: string,
): DetectedTechnology {
  return {
    name: rule.name,
    category: rule.category,
    confidence,
    ...(version ? { version } : {}),
    ...(rule.icon ? { icon: rule.icon } : {}),
    ...(rule.website ? { website: rule.website } : {}),
  };
}

/**
 * Detecta tecnologías a partir de las características extraídas de un sitio.
 * - Deduplica por nombre.
 * - Expande `implies` de forma transitiva sin sobrescribir detecciones directas.
 * - Ordena por categoría (orden canónico), confianza descendente y nombre.
 */
export function detectTechnologies(
  input: DetectionInput,
  rules: Rule[] = RULES,
): DetectedTechnology[] {
  const rulesByName = new Map<string, Rule>(
    rules.map((rule) => [rule.name, rule]),
  );
  const technologies = new Map<string, DetectedTechnology>();

  for (const rule of rules) {
    const result = matchRule(rule, input);
    if (result.confidence === 0) {
      continue;
    }

    const technology = toTechnology(
      rule,
      result.confidence,
      result.version,
    );
    // Si hubiera reglas duplicadas, nos quedamos con la de mayor confianza.
    const previous = technologies.get(rule.name);
    if (!previous || technology.confidence > previous.confidence) {
      technologies.set(rule.name, technology);
    }
  }

  // Expansión transitiva de implicaciones (BFS con conjunto de visitados).
  const queue: DetectedTechnology[] = [...technologies.values()];
  const expanded = new Set<string>();

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current || expanded.has(current.name)) {
      continue;
    }
    expanded.add(current.name);

    const rule = rulesByName.get(current.name);
    for (const impliedName of rule?.implies ?? []) {
      if (technologies.has(impliedName)) {
        continue;
      }

      const impliedRule = rulesByName.get(impliedName);
      if (!impliedRule) {
        continue;
      }

      const implied = toTechnology(impliedRule, IMPLIED_CONFIDENCE);
      technologies.set(impliedName, implied);
      queue.push(implied);
    }
  }

  const categoryOrder = new Map<Category, number>(
    CATEGORIES.map((category, index) => [category, index]),
  );

  return [...technologies.values()].sort((a, b) => {
    const categoryA = categoryOrder.get(a.category) ?? CATEGORIES.length;
    const categoryB = categoryOrder.get(b.category) ?? CATEGORIES.length;

    if (categoryA !== categoryB) {
      return categoryA - categoryB;
    }
    if (a.confidence !== b.confidence) {
      return b.confidence - a.confidence;
    }
    return a.name.localeCompare(b.name, "es");
  });
}

function collectPatterns(rule: Rule): Array<[source: string, pattern: string]> {
  const entries: Array<[string, string]> = [];

  for (const [header, pattern] of Object.entries(rule.patterns.headers ?? {})) {
    entries.push([`header:${header}`, pattern]);
  }
  for (const pattern of rule.patterns.cookies ?? []) {
    entries.push(["cookie", pattern]);
  }
  for (const pattern of rule.patterns.html ?? []) {
    entries.push(["html", pattern]);
  }
  for (const pattern of rule.patterns.scripts ?? []) {
    entries.push(["script", pattern]);
  }
  for (const pattern of rule.patterns.resources ?? []) {
    entries.push(["resource", pattern]);
  }
  for (const pattern of rule.patterns.css ?? []) {
    entries.push(["css", pattern]);
  }
  for (const pattern of rule.patterns.classes ?? []) {
    entries.push(["class", pattern]);
  }
  for (const [meta, pattern] of Object.entries(rule.patterns.meta ?? {})) {
    entries.push([`meta:${meta}`, pattern]);
  }
  for (const pattern of rule.patterns.js ?? []) {
    entries.push(["js", pattern]);
  }
  for (const pattern of rule.patterns.url ?? []) {
    entries.push(["url", pattern]);
  }

  return entries;
}

/**
 * Valida la base de reglas: nombres únicos, regex compilables, al menos un
 * patrón por regla e `implies` que apunten a tecnologías existentes.
 */
export function validateRules(rules: Rule[]): string[] {
  const errors: string[] = [];
  const nameCounts = new Map<string, number>();

  for (const rule of rules) {
    const count = nameCounts.get(rule.name) ?? 0;
    nameCounts.set(rule.name, count + 1);
    if (count > 0) {
      errors.push(`Nombre duplicado: ${rule.name}`);
    }

    const patterns = collectPatterns(rule);
    if (patterns.length === 0) {
      errors.push(`La regla ${rule.name} no tiene patrones`);
    }

    for (const [source, pattern] of patterns) {
      if (compilePattern(pattern) === null) {
        errors.push(
          `Regex inválida en ${rule.name} (${source}): ${pattern}`,
        );
      }
    }
  }

  for (const rule of rules) {
    for (const impliedName of rule.implies ?? []) {
      if (!nameCounts.has(impliedName)) {
        errors.push(
          `implies desconocido en ${rule.name}: ${impliedName}`,
        );
      }
    }
  }

  return errors;
}
