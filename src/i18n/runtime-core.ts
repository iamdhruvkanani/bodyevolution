import { Fragment } from "react/jsx-runtime";
import { T, TEl } from "@/i18n/client";
import { hasWords } from "@/i18n/translate";

/**
 * Every bit of text on the site passes through here, which is why pages can be
 * written in plain English JSX and still appear in Hindi and Gujarati.
 * tsconfig.json points `jsxImportSource` at this folder.
 */
type Props = Record<string, unknown>;
type Make = (type: unknown, props: Props) => unknown;

const ATTRS = ["aria-label", "placeholder", "alt", "title"];
const SKIP = new Set(["script", "style", "title", "noscript", "meta", "link", "code"]);
const isText = (c: unknown) => typeof c === "string" || typeof c === "number";

/** Join neighbouring text and numbers ("6", " of ", "12") into one run, so it can be translated as a phrase */
export function runs(children: unknown, make: Make): unknown {
  if (isText(children)) return typeof children === "string" && hasWords(children) ? make(T, { s: children }) : children;
  if (!Array.isArray(children) || !children.some((c) => typeof c === "string" && hasWords(c))) return children;
  // Same length and order as before, so React keeps everything around the text (a focused box, say) in place
  const out: unknown[] = children.map((c) => (isText(c) ? null : c));
  let run = "";
  let at = -1;
  const flush = () => {
    if (at >= 0) out[at] = hasWords(run) ? make(T, { s: run }) : run;
    run = "";
    at = -1;
  };
  children.forEach((c, i) => {
    if (isText(c)) {
      if (at < 0) at = i;
      run += c;
    } else if (c !== null && c !== undefined && typeof c !== "boolean") flush();
  });
  flush();
  return out;
}

/** Swaps text for translatable text. Only touches real page elements, never components. */
export function prepare(type: unknown, props: Props, make: Make): [unknown, Props] {
  // translate="no" is for what people typed themselves
  if (type === Fragment) {
    const children = runs(props.children, make);
    return [type, children === props.children ? props : { ...props, children }];
  }
  if (typeof type !== "string" || SKIP.has(type) || props.translate === "no") return [type, props];
  let next = props;
  if (type === "option") {
    const c = props.children;
    const text = Array.isArray(c) && c.every(isText) ? c.join("") : c;
    if (typeof text === "string" && hasWords(text)) return [TEl, { ...props, children: text, $as: type, $attrs: ["children"] }];
    return [type, props];
  }
  if (props.children !== undefined) {
    const children = runs(props.children, make);
    if (children !== props.children) next = { ...props, children };
  }
  const attrs = ATTRS.filter((a) => typeof props[a] === "string" && hasWords(props[a] as string));
  return attrs.length ? [TEl, { ...next, $as: type, $attrs: attrs }] : [type, next];
}
