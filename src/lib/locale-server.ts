import { cookies, headers } from "next/headers";
import { detectLocaleFromAcceptLanguage, type Locale } from "./i18n";

export const LOCALE_COOKIE = "detectortechwebs-locale";

export async function getRequestLocale(): Promise<Locale> {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (saved === "es" || saved === "en") return saved;
  return detectLocaleFromAcceptLanguage((await headers()).get("accept-language"));
}
