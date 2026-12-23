"use client";

import type { CSSProperties } from "react";
import { useT } from "@/i18n/client";

/** A heading whose words rise into place one after another. Use inside an element with data-reveal="words".
    A Hindi heading of one sentence drops its closing "।", which reads as a letter at this size. */
export function RiseText({ text }: { text: string }) {
  const t = useT();
  return t(text).replace(/^([^।]*)।$/, "$1").split(" ").map((word, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span className="rise"><span translate="no" style={{ ["--i" as string]: i } as CSSProperties}>{word}</span></span>
    </span>
  ));
}
