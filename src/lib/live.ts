/**
 * LIVE CONTENT. The files in src/content and src/config hold the starting text,
 * prices and photos. Anything changed in the admin (/admin) is laid over them
 * here, so every page keeps importing the same names and simply sees the newest
 * values.
 *
 *   export const coach = live("coach", { name: "...", ... });   can be edited in the admin
 *   export const nav = derive(() => all.filter(...));           worked out from live content
 *
 * On the server, src/server/site.ts reads the saved changes and calls applyLive().
 * In the browser the same changes arrive in window.__be, written into the page by
 * src/app/layout.tsx before any script runs, so both always agree.
 *
 * Do not copy live values into a constant of your own ("const first = programs[0]")
 * at the top of a file: it would keep the old value. Read them when drawing, or use derive().
 */
type Data = Record<string, unknown>;
type State = { data: Data; text: string; run: (() => void)[]; start: Data; every: Record<string, string> };
type Box = { __beLive?: State; __be?: Data };

const box = globalThis as Box;
const state: State = (box.__beLive ??= { data: box.__be ?? {}, text: "", run: [], start: {}, every: {} });

const plain = (v: unknown): v is Data => typeof v === "object" && v !== null && !Array.isArray(v);

/** Saved values over the starting ones. Lists are replaced whole; a field added to the code later still gets its starting value. */
export function merge(start: unknown, saved: unknown): unknown {
  if (saved === undefined) return start;
  if (!plain(start) || !plain(saved)) return saved;
  const out: Data = { ...start };
  for (const k of Object.keys(saved)) out[k] = merge(start[k], saved[k]);
  return out;
}

/** The same, for one piece of content. Lists made with `every` also get entries that were added to the code after the list was saved. */
export function latest(key: string, saved: unknown): unknown {
  const start = state.start[key], id = state.every[key], out = merge(start, saved);
  if (!id || !Array.isArray(start) || !Array.isArray(out)) return out;
  return [...out, ...(start as Data[]).filter((s) => !(out as Data[]).some((o) => o?.[id] === s[id]))];
}

const copy = <T>(v: T): T => (v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T));

/** Change what is inside, keeping the same object, because other files already hold on to it */
function refill(target: object, next: object) {
  if (Array.isArray(target)) {
    target.length = 0;
    target.push(...(next as unknown[]));
    return;
  }
  const t = target as Data;
  for (const k of Object.keys(t)) if (!(k in next)) delete t[k];
  Object.assign(t, next);
}

export function live<T extends object>(key: string, start: T, o: { /** The website needs every entry of this list: the name of its id */ every?: string } = {}): T {
  state.start[key] = start;
  if (o.every) state.every[key] = o.every;
  const now = () => copy(latest(key, state.data[key])) as object;
  const target = now();
  state.run.push(() => refill(target, now()));
  return target as T;
}

export function derive<T extends object>(make: () => T): T {
  const target = make();
  state.run.push(() => refill(target, make()));
  return target;
}

/** Server only: use these saved changes from now on */
export function applyLive(data: Data) {
  const text = JSON.stringify(data);
  if (text === state.text) return;
  state.text = text;
  state.data = data;
  for (const f of state.run) f();
}

/** The starting value of a piece of content, before anything was changed in the admin */
export const startOf = (key: string): unknown => copy(state.start[key]);
