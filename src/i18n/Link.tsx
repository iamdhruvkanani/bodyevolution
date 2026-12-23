"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useLang } from "@/i18n/client";
import { localPath } from "@/i18n/config";

/** next/link that stays in the language being read. Use this instead of next/link everywhere. */
export default function Link({ href, ...props }: Omit<ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  return <NextLink href={localPath(href, useLang())} {...props} />;
}
