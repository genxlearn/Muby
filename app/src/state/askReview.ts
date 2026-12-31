/* The App Store's own rating box. It comes after she has finished something,
   never at launch, never from a button and at most once a version; Apple
   decides whether it is really shown. "Đánh giá trên App Store" in Cài đặt
   opens the store instead. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { expo } from '../../app.json';
import { mayAsk, Reviewed } from '../data/review';
import { useApp } from '../navigation/AppContext';

/* About the app, not the baby: "Xóa dữ liệu của bé" leaves it alone. */
const KEY = 'muby.review';
const read = async (): Promise<Reviewed> => JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}');
const write = (r: Reviewed) => AsyncStorage.setItem(KEY, JSON.stringify(r));

async function ask() {
  try {
    const seen = await read();
    if (AppState.currentState !== 'active' || !mayAsk(seen, expo.version)) return;
    /* Loaded only now: a build without it must still open. */
    const store = require('expo-store-review') as typeof import('expo-store-review');
    if (!(await store.isAvailableAsync())) return;
    await write({ ...seen, asked: expo.version });
    await store.requestReview();
  } catch {
    /* She has lost nothing. */
  }
}

/** The two moments: "Đã ghi…" has been on screen to its end, or she has gone
 *  from a game back to Tuần này. */
export function useAskReview() {
  const { route, toastVal, logSheet, paywall } = useApp();
  const said = useRef<{ id: number; at: number } | null>(null);
  const busy = useRef(false);
  busy.current = !!logSheet || !!paywall || route.flow !== 'app';

  useEffect(() => {
    void read()
      .then(r => (r.first == null ? write({ ...r, first: Date.now() }) : undefined))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (toastVal) {
      said.current = toastVal.text.startsWith('Đã ghi') ? { id: toastVal.id, at: Date.now() } : null;
      return;
    }
    /* "Hoàn tác", or another page, takes it away sooner than its six seconds. */
    const done = said.current && Date.now() - said.current.at > 5800;
    said.current = null;
    if (done && !busy.current) void ask();
  }, [toastVal]);

  const from = useRef(route);
  useEffect(() => {
    const played = from.current.stack === 'game' && !route.stack && route.tab === 'today';
    from.current = route;
    if (!played) return;
    const t = setTimeout(() => !busy.current && void ask(), 900);
    return () => clearTimeout(t);
  }, [route]);
}
