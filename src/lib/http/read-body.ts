export const MAX_HTML_BYTES = 2 * 1024 * 1024; // 2 MB

function isTextualContentType(contentType: string): boolean {
  if (!contentType) {
    // Sin Content-Type: intentamos leer igualmente.
    return true;
  }
  return /^text\//i.test(contentType) || /(?:html|xml|json|javascript|ecmascript)/i.test(contentType);
}

function getCharset(contentType: string): string {
  const match = /charset\s*=\s*"?([^";\s]+)"?/i.exec(contentType);
  return match?.[1] ?? "utf-8";
}

/**
 * Lee el cuerpo de la respuesta como texto con límite de bytes.
 * Si el contenido es binario (imagen, PDF...) devuelve cadena vacía.
 * Si supera el límite, trunca en lugar de fallar.
 */
export async function readBodyWithLimit(
  response: Response,
  maxBytes: number = MAX_HTML_BYTES,
): Promise<string> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!isTextualContentType(contentType)) {
    await response.body?.cancel().catch(() => undefined);
    return "";
  }

  const body = response.body;
  if (!body) {
    return "";
  }

  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (total < maxBytes) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      if (!value || value.byteLength === 0) {
        continue;
      }

      const remaining = maxBytes - total;
      const slice =
        value.byteLength > remaining ? value.subarray(0, remaining) : value;
      chunks.push(slice);
      total += slice.byteLength;

      if (slice.byteLength < value.byteLength) {
        break;
      }
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const charset = getCharset(contentType);
  try {
    return new TextDecoder(charset, { fatal: false }).decode(merged);
  } catch {
    return new TextDecoder("utf-8", { fatal: false }).decode(merged);
  }
}
