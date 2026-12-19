"use server";

import { cookies } from "next/headers";
import { LOCALE_COOKIE } from "@/lib/locale-server";
import type { Locale } from "@/lib/i18n";

export async function setLocale(locale: Locale): Promise<void> {
  if (locale !== "es" && locale !== "en") return;
  (await cookies()).set(LOCALE_COOKIE, locale, {
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
    secure: process.env.NODE_ENV === "production",
  });
}
