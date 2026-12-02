"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

/**
 * Filter state that lives in the URL (?goal=pcos&diet=veg) so a filtered view
 * can be shared. The server and the first render always use `defaults`; the
 * real values are read from the URL right after the page loads. Unknown or
 * invalid values in the URL are ignored (`valid` says what each key may be).
 */
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("popstate", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("popstate", cb);
  };
};
const getSearch = () => window.location.search;
const getServerSearch = () => "";

export function useQueryFilters<T extends Record<string, string>>(defaults: T, valid: { [K in keyof T]: readonly string[] }) {
  const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);

  const state = useMemo(() => {
    const q = new URLSearchParams(search);
    const next = { ...defaults };
    (Object.keys(defaults) as (keyof T)[]).forEach((k) => {
      const v = q.get(k as string);
      if (v && valid[k].includes(v)) next[k] = v as T[keyof T];
    });
    return next;
    // defaults and valid are constants defined outside the component
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const update = useCallback(
    (patch: Partial<T>) => {
      const next = { ...state, ...patch };
      const url = new URL(window.location.href);
      (Object.keys(defaults) as (keyof T)[]).forEach((k) => {
        if (next[k] === defaults[k]) url.searchParams.delete(k as string);
        else url.searchParams.set(k as string, next[k]);
      });
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      listeners.forEach((l) => l());
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state],
  );

  const reset = useCallback(() => update(defaults), [update, defaults]);
  return { state, update, reset };
}
