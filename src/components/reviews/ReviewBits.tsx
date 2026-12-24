"use client";

import { formatDate } from "@/i18n/dates";
import { useLang } from "@/i18n/client";

/** "December 2026" in the reader's language */
export function Month({ at }: { at: number }) {
  return <time dateTime={new Date(at).toISOString().slice(0, 7)} translate="no">{formatDate(at, useLang(), { month: "long", year: "numeric" })}</time>;
}
