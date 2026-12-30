/* ============================================================
   RUNNING TIMERS

   A timer that is *running* (Đếm giờ bú mẹ, Đếm giờ ngủ) has to survive
   the app being backgrounded or killed, so only the start instants are
   stored and elapsed time is derived from the clock. Storing a ticking
   number would drift and would be wrong after a cold start.

   Kept on this phone, matching LogContext's pattern.
   ============================================================ */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

export type Side = 'left' | 'right';

/** A feed in progress. `side` is null only in a clock that an older build had
 *  paused; it goes on from `held` or `last`. */
export interface FeedTimer {
  kind: 'feed';
  startedAt: number;
  side: Side | null;
  held?: Side;
  /** The side that ran last, once `side` is null. */
  last?: Side;
  /** When the current side started counting. */
  sideSince: number;
  /** Time banked on each side before the current run. */
  leftMs: number;
  rightMs: number;
}

export interface SleepTimer {
  kind: 'sleep';
  startedAt: number;
}

export type RunningTimer = FeedTimer | SleepTimer | null;

export interface TimerApi {
  ready: boolean;
  timer: RunningTimer;

  /** False when a timer of the OTHER kind is already running, in which
   *  case nothing is started: the running one holds time she has not
   *  saved, so it is never silently thrown away. */
  startSleep: (at?: number) => Promise<boolean>;
  startFeed: (side: Side, at?: number) => Promise<boolean>;
  /** Tap the other side: bank the current one and start the new one. */
  switchSide: (side: Side) => Promise<void>;
  /** Drop the timer without logging anything. */
  cancel: () => Promise<void>;
  /** Put a timer back after "Hoàn tác", unless another one has started. */
  restore: (timer: RunningTimer) => Promise<void>;
  clearBabyData: () => Promise<void>;
}

const TIMER_KEY = 'bww.timer.v1.local';
/* The skills she ticked before 1.1. Nothing shows them now, but they are hers:
   they stay on the phone until she erases everything. */
const STONE_KEY = 'bww.milestones.v1.local';

const Ctx = createContext<TimerApi | null>(null);

export function useTimers(): TimerApi {
  const c = useContext(Ctx);
  if (!c) throw new Error('useTimers must be used within <TimerProvider>');
  return c;
}

/** Milliseconds banked on a side, including the run in progress. */
export function sideMs(t: FeedTimer, side: Side, now = Date.now()): number {
  const banked = side === 'left' ? t.leftMs : t.rightMs;
  return t.side === side ? banked + Math.max(0, now - t.sideSince) : banked;
}

/** Total elapsed for either kind of timer. */
export function elapsedMs(t: RunningTimer, now = Date.now()): number {
  if (!t) return 0;
  if (t.kind === 'sleep') return Math.max(0, now - t.startedAt);
  return sideMs(t, 'left', now) + sideMs(t, 'right', now);
}

/** mm:ss, rolling over to h:mm:ss past an hour. */
export function clockOf(ms: number): string {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${p(m)}:${p(sec)}` : `${p(m)}:${p(sec)}`;
}

/** Re-renders once a second while `active`, so a running clock ticks. */
export function useTick(active: boolean): number {
  const [, set] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => set(n => n + 1), 1000);
    return () => clearInterval(id);
  }, [active]);
  return Date.now();
}

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [timer, setTimer] = useState<RunningTimer>(null);

  useEffect(() => {
    let alive = true;
    setReady(false);
    AsyncStorage.getItem(TIMER_KEY)
      .then(raw => {
        if (alive) setTimer(raw ? (JSON.parse(raw) as RunningTimer) : null);
      })
      .catch(() => {
        if (alive) setTimer(null);
      })
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  const timerRef = useRef(timer);
  timerRef.current = timer;
  const save = useCallback(async (next: RunningTimer) => {
    /* What starts right after this one must see it before the next render. */
    timerRef.current = next;
    setTimer(next);
    if (next) await AsyncStorage.setItem(TIMER_KEY, JSON.stringify(next));
    else await AsyncStorage.removeItem(TIMER_KEY);
  }, []);

  /* There is one timer slot. Starting a feed while a sleep ran used to
     overwrite it, destroying an unlogged giấc ngủ with no warning, and the
     reverse happened too. Refuse instead, and let the screen say why: the
     running timer is data she has not saved yet. */
  const startSleep = useCallback<TimerApi['startSleep']>(
    async at => {
      if (timerRef.current && timerRef.current.kind !== 'sleep') return false;
      await save({ kind: 'sleep', startedAt: at ?? Date.now() });
      return true;
    },
    [save],
  );

  const startFeed = useCallback<TimerApi['startFeed']>(
    async (side, at) => {
      if (timerRef.current && timerRef.current.kind !== 'feed') return false;
      const t = at ?? Date.now();
      await save({ kind: 'feed', startedAt: t, side, sideSince: t, leftMs: 0, rightMs: 0 });
      return true;
    },
    [save],
  );

  const switchSide = useCallback<TimerApi['switchSide']>(async side => {
    setTimer(cur => {
      if (!cur || cur.kind !== 'feed') return cur;
      const now = Date.now();
      const run = cur.side ? Math.max(0, now - cur.sideSince) : 0;
      const next: FeedTimer = {
        ...cur,
        leftMs: cur.leftMs + (cur.side === 'left' ? run : 0),
        rightMs: cur.rightMs + (cur.side === 'right' ? run : 0),
        side,
        held: undefined,
        last: side,
        sideSince: now,
      };
      AsyncStorage.setItem(TIMER_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const cancel = useCallback<TimerApi['cancel']>(async () => save(null), [save]);
  const restore = useCallback<TimerApi['restore']>(
    async t => {
      if (!timerRef.current) await save(t);
    },
    [save],
  );

  const clearBabyData = useCallback(async () => {
    await AsyncStorage.multiRemove([TIMER_KEY, STONE_KEY]);
    setTimer(null);
  }, []);

  const api = useMemo<TimerApi>(
    () => ({ ready, timer, startSleep, startFeed, switchSide, cancel, restore, clearBabyData }),
    [ready, timer, startSleep, startFeed, switchSide, cancel, restore, clearBabyData],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
