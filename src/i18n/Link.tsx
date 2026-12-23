"use client";

import NextLink from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { useLang, useT } from "@/i18n/client";
import { localPath } from "@/i18n/config";
import { textIn } from "@/i18n/jsx-runtime";

/** next/link that stays in the language being read, words included. Use this instead of next/link everywhere. */
export default function Link({ href, children, "aria-label": label, ...props }: Omit<ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  const t = useT();
  return <NextLink href={localPath(href, useLang())} aria-label={label && t(label)} {...props}>{textIn(children) as ReactNode}</NextLink>;
}
