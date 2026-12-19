import type { DetectedTechnology } from "./detector/types";

/** Respuesta pública de `POST /api/analyze`. */
export interface AnalyzeResult {
  url: string;
  finalUrl: string;
  status: number;
  responseTimeMs: number;
  technologies: DetectedTechnology[];
}

/** Cuerpo de error uniforme de la API. */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    /** Código HTTP devuelto por el sitio analizado, si aplica. */
    status?: number;
  };
}
