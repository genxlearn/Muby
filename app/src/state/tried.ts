/* The games she has ticked as tried, kept on this phone. No score and no
   streak: only a mark on the card, so she can find the ones still new. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';
import { LEAPS } from '../data/sampleData';
import { suggestedGame } from '../data/today';
import { useBaby } from './BabyContext';

/* Named like the rest of the baby's data, so "Xóa dữ liệu của bé" takes it. */
const KEY = 'bww.tried.v1.local';
const id = (leap: number, game: number) => leap + '-' + game;

let tried: ReadonlySet<string> = new Set();
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const show = (next: ReadonlySet<string>) => {
  tried = next;
  listeners.forEach(f => f());
};
const load = () =>
  (loading ??= AsyncStorage.getItem(KEY)
    .then(raw => {
      const list: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(list)) show(new Set(list.filter(x => typeof x === 'string')));
    })
    .catch(e => {
      loading = null;
      throw e;
    }));

const subscribe = (f: () => void) => {
  listeners.add(f);
  load().catch(() => {});
  return () => void listeners.delete(f);
};

export function useTried() {
  const now = useSyncExternalStore(subscribe, () => tried);
  return {
    has: (leap: number, game: number) => now.has(id(leap, game)),
    /** Rejects when it could not be written, and then nothing has changed. */
    toggle: async (leap: number, game: number) => {
      await load();
      const next = new Set(tried);
      if (!next.delete(id(leap, game))) next.add(id(leap, game));
      await AsyncStorage.setItem(KEY, JSON.stringify([...next]));
      show(next);
    },
  };
}

/* ---------- the game of the day ---------- */
const DAY_KEY = 'bww.todaygame.v1.local';
/** Chosen once a day, and again when the baby's dates are corrected. */
interface Chosen {
  day: string;
  born: string;
  leap: number;
  game: number;
}
let chosen: Chosen | null = null;
let read = false;
const tell = () => listeners.forEach(f => f());
/* Read as the app starts, or the card would show one game and then another. */
void Promise.all([load().catch(() => {}), AsyncStorage.getItem(DAY_KEY).catch(() => null)]).then(([, raw]) => {
  try {
    chosen = raw ? (JSON.parse(raw) as Chosen) : null;
  } catch {}
  read = true;
  tell();
});

/** Ticking it as tried does not change it until tomorrow. */
export function useTodayGame() {
  const { baby, state } = useBaby();
  const { has } = useTried();
  const [kept, known] = [useSyncExternalStore(subscribe, () => chosen), useSyncExternalStore(subscribe, () => read)];
  const day = new Date().toDateString();
  const born = baby?.dob + '/' + (baby?.dueDate ?? '');
  const leap = LEAPS.find(l => l.n === kept?.leap);
  const title = kept && leap?.sunnyPlay[kept.game]?.title;
  const same = kept && leap && title && kept.day === day && kept.born === born;
  const game = same ? { leap, index: kept.game, title } : suggestedGame(state, has);
  const [n, index] = [game.leap.n, game.index];
  useEffect(() => {
    if (!known || same || !baby) return;
    chosen = { day, born, leap: n, game: index };
    AsyncStorage.setItem(DAY_KEY, JSON.stringify(chosen)).catch(() => {});
    tell();
  }, [known, same, baby, day, born, n, index]);
  return { ...game, tried: has(n, index) };
}

/** The stored list goes with the rest of the baby's data. */
export const clearTried = () => {
  chosen = null;
  show(new Set());
};
