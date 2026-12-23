import type { CSSProperties } from "react";

/** A heading whose words rise into place one after another. Use inside an element with data-reveal="words". */
export function RiseText({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span className="rise"><span style={{ ["--i" as string]: i } as CSSProperties}>{word}</span></span>
    </span>
  ));
}
