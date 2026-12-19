export type SecurityErrorCode =
  | "INVALID_URL"
  | "UNSUPPORTED_PROTOCOL"
  | "BLOCKED_CREDENTIALS"
  | "BLOCKED_PORT"
  | "BLOCKED_HOST"
  | "BLOCKED_IP"
  | "DNS_LOOKUP_FAILED"
  | "TOO_MANY_REDIRECTS";

/** Error de validación/navegación segura; la API lo traduce a su código público. */
export class SecurityError extends Error {
  readonly code: SecurityErrorCode;

  constructor(code: SecurityErrorCode, message: string) {
    super(message);
    this.name = "SecurityError";
    this.code = code;
  }
}
