import { useState } from 'react';
import { Route, useOptionalApp } from './AppContext';

/* Coming back to a page has to look like she never left: same place on the
   page, same day and filter. A page is taken down while another one covers
   it, so what it must remember hangs on its route. The route is the object
   `back` returns to, and it goes when the route does. */
const memory = new WeakMap<Route, Record<string, unknown>>();

export function useKeep(): Record<string, unknown> {
  const route = useOptionalApp()?.route;
  const [own] = useState(() => ({}));
  if (!route) return own;
  let kept = memory.get(route);
  if (!kept) memory.set(route, (kept = {}));
  return kept;
}

/** useState that is still there when she comes back. */
export function useKept<T>(key: string, initial: T) {
  const kept = useKeep();
  const [value, set] = useState<T>(() => (key in kept ? (kept[key] as T) : initial));
  return [
    value,
    (next: T) => {
      kept[key] = next;
      set(next);
    },
  ] as const;
}
