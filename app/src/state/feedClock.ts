/* The feed clock: when to say "đổi bên", and how a feed is written down.

   She taps a side, the other side, and "Bé bú xong". Nothing is reviewed and
   nothing is asked, except when the clock has run so long that it was most
   likely forgotten. How many minutes a side should take is hers to say: Muby
   never suggests a number. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { BreastSide, feedText, LONG_FEED, sidesText, splitText } from '../data/logText';
import { useApp } from '../navigation/AppContext';
import { LogEntry, useLogs } from './LogContext';
import { FeedTimer, Side, sideMs, useTimers } from './TimerContext';

const MIN = 60000;

/* ---------- minutes a side ---------- */

/* Named like the rest of the baby's data, so "Xóa dữ liệu của bé" takes it. */
const KEY = 'bww.switchafter.v1.local';
export const SWITCH_AFTER = [5, 10, 15, 20] as const;

export interface SwitchAfter {
  ready: boolean;
  /** undefined: not asked yet. null: she wants no reminder. */
  minutes?: number | null;
}
let after: SwitchAfter = { ready: false };
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const show = (next: SwitchAfter) => {
  after = next;
  listeners.forEach(f => f());
};
const load = () =>
  (loading ??= AsyncStorage.getItem(KEY)
    .then(raw => {
      if (after.ready) return;
      const n = Number(raw);
      show({ ready: true, minutes: raw == null ? undefined : SWITCH_AFTER.some(x => x === n) ? n : null });
    })
    .catch(() => show({ ready: true })));

export const useSwitchAfter = () =>
  useSyncExternalStore(
    f => {
      listeners.add(f);
      void load();
      return () => void listeners.delete(f);
    },
    () => after,
  );

export function setSwitchAfter(minutes: number | null) {
  show({ ready: true, minutes });
  AsyncStorage.setItem(KEY, String(minutes ?? 'none')).catch(() => {});
}
/** She has just allowed notifications: the one for this side can be set now. */
export const refreshSwitchAfter = () => show({ ...after });
export const clearSwitchAfter = () => show({ ready: true });

/* ---------- when it is time ---------- */
const other = (s: Side): Side => (s === 'left' ? 'right' : 'left');
const banked = (t: FeedTimer, s: Side) => (s === 'left' ? t.leftMs : t.rightMs);

/** The moment the side that is running reaches her minutes. Null when nothing
 *  runs, or when that side had them before this run: once a side is enough. */
export function switchAt(t: FeedTimer, minutes?: number | null): number | null {
  if (!t.side || !minutes || banked(t, t.side) >= minutes * MIN) return null;
  return t.sideSince + minutes * MIN - banked(t, t.side);
}

/** The other side has had its minutes too, so there is nothing to change to. */
export const bothDone = (t: FeedTimer, minutes?: number | null) => !!t.side && !!minutes && banked(t, other(t.side)) >= minutes * MIN;

/* ---------- writing it down ---------- */
export interface Counted {
  /** Under a minute: a tap by mistake, never written. */
  short: boolean;
  /** Longer than a feed is likely to be. */
  long: boolean;
  minutes: number;
  side: BreastSide;
  split?: string;
  lastSide?: Side;
}

/** The wrong side, put right at once. Anything longer is kept: the side the
 *  baby finished on is what she looks for next time. */
const SLIP = 5000;

/** What the clock comes to, in whole minutes. */
export function countFeed(t: FeedTimer, now = Date.now()): Counted {
  const left = sideMs(t, 'left', now);
  const right = sideMs(t, 'right', now);
  const both = left >= SLIP && right >= SLIP;
  const side: BreastSide = both ? 'both' : left >= right ? 'left' : 'right';
  return {
    short: left + right < MIN,
    long: left + right > LONG_FEED * MIN,
    /* Two whole figures add up to the one that is kept. */
    minutes: left >= MIN && right >= MIN ? Math.round(left / MIN) + Math.round(right / MIN) : Math.max(1, Math.round((left + right) / MIN)),
    side,
    split: both ? splitText(left, right) : undefined,
    lastSide: both ? (t.side ?? t.held ?? t.last) : (side as Side),
  };
}

/* Two quick taps, on the bar or in the sheet, must not write two feeds. */
let busy = false;

/** "Bé bú xong". Resolves with 'long', and nothing written, when she has to be
 *  asked first; `sure` or `fixed` is her answer. */
export function useFinishFeed() {
  const ctx = useApp();
  const { addLog } = useLogs();
  const { cancel, startSleep } = useTimers();
  return async (
    timer: FeedTimer,
    { now, sure, fixed, sleep }: { now?: number; sure?: boolean; fixed?: { minutes: number; side: BreastSide }; sleep?: boolean } = {},
  ): Promise<'saved' | 'short' | 'long' | 'failed'> => {
    if (busy) return 'failed';
    const c = countFeed(timer, now);
    if (c.long && !sure && !fixed) return 'long';
    busy = true;
    try {
      if (c.short && !fixed) {
        await cancel();
        if (sleep) await startSleep();
        ctx.toast('Cữ bú dưới 1 phút nên Muby không lưu.');
        return 'short';
      }
      const f = fixed ?? c;
      const entry: Omit<LogEntry, 'id'> = {
        type: 'feed',
        label: 'Cữ ăn',
        detail: feedText('Bú mẹ', f.minutes, f.side, fixed ? undefined : c.split),
        icon: '🍼',
        at: timer.startedAt,
        minutes: f.minutes,
        side: f.side,
        lastSide: f.side === 'both' ? c.lastSide : f.side,
      };
      await addLog(entry);
      /* The clock goes last: the feed is already on disk. */
      await cancel();
      if (sleep) await startSleep();
      ctx.toast(sidesText(entry));
      return 'saved';
    } catch {
      ctx.toast('Chưa lưu được cữ bú. Đồng hồ vẫn còn, mẹ thử lại nhé.');
      return 'failed';
    } finally {
      busy = false;
    }
  };
}
