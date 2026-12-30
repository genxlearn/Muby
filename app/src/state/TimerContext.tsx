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

/** A feed in progress. `side` is null while it is paused; it goes on from
 *  `last`, or `held` in a clock that an older build had paused. */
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
  /** When the baby woke up. The clock stands still from then on, and what it
   *  counted waits here until she saves it, even if the app is closed. */
  endedAt?: number;
  /** When she tapped "Bé đã dậy". */
  saidAt?: number;
  /** She has set the time the baby woke up herself. */
  picked?: boolean;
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
  /** Stops the feed for a while; what each side has counted stays. */
  pauseFeed: () => Promise<void>;
  /** Drop the timer without logging anything. */
  cancel: () => Promise<void>;
  /** "Bé đã dậy": holds the sleep clock at this moment, unsaved. */
  finish: () => Promise<void>;
  /** Puts right the times of a sleep that waits to be saved. */
  adjustSleep: (times: { startedAt?: number; endedAt?: number }) => Promise<void>;
  /** Lets it run on: the baby went back to sleep. */
  resume: () => Promise<void>;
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

/** The same feed, going on with that side, or paused. */
function turned(t: FeedTimer, side: Side | null, now = Date.now()): FeedTimer {
  return {
    ...t,
    leftMs: sideMs(t, 'left', now),
    rightMs: sideMs(t, 'right', now),
    side,
    held: undefined,
    last: side ?? t.side ?? t.last,
    sideSince: now,
  };
}

/** Total elapsed for either kind of timer. */
export function elapsedMs(t: RunningTimer, now = Date.now()): number {
  if (!t) return 0;
  if (t.kind === 'sleep') return Math.max(0, (t.endedAt ?? now) - t.startedAt);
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
    const cur = timerRef.current;
    if (cur?.kind === 'feed' && cur.side !== side) await save(turned(cur, side));
  }, [save]);
  const pauseFeed = useCallback<TimerApi['pauseFeed']>(async () => {
    const cur = timerRef.current;
    if (cur?.kind === 'feed' && cur.side) await save(turned(cur, null));
  }, [save]);

  const cancel = useCallback<TimerApi['cancel']>(async () => save(null), [save]);
  const finish = useCallback<TimerApi['finish']>(async () => {
    const cur = timerRef.current;
    if (cur?.kind !== 'sleep' || cur.endedAt != null) return;
    const now = Date.now();
    await save({ ...cur, endedAt: now, saidAt: now });
  }, [save]);
  const adjustSleep = useCallback<TimerApi['adjustSleep']>(async times => {
    const cur = timerRef.current;
    if (cur?.kind !== 'sleep') return;
    const now = Date.now();
    await save({ ...cur, endedAt: cur.endedAt ?? now, saidAt: cur.saidAt ?? now, ...times, picked: cur.picked || times.endedAt != null });
  }, [save]);
  const resume = useCallback<TimerApi['resume']>(async () => {
    const cur = timerRef.current;
    if (cur?.kind === 'sleep') await save({ kind: 'sleep', startedAt: cur.startedAt });
  }, [save]);
  const restore = useCallback<TimerApi['restore']>(
    async t => {
      if (!timerRef.current) await save(t);
    },
    [save],
  );

  const clearBabyData = useCallback(async () => {
    await AsyncStorage.multiRemove([TIMER_KEY, STONE_KEY]);
    timerRef.current = null;
    setTimer(null);
  }, []);

  const api = useMemo<TimerApi>(
    () => ({ ready, timer, startSleep, startFeed, switchSide, pauseFeed, cancel, finish, adjustSleep, resume, restore, clearBabyData }),
    [ready, timer, startSleep, startFeed, switchSide, pauseFeed, cancel, finish, adjustSleep, resume, restore, clearBabyData],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
