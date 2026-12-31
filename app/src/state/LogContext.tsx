/* ============================================================
   LOG CONTEXT: everything mama records, kept on this phone.

   Quick Log entries (cữ ăn / giấc ngủ / tã / cảm xúc / dỗ bé) and body
   measurements both live here. Before this existed both flows only showed
   a success toast and dropped the input on the floor.
   ============================================================ */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isMeal, minutesFrom } from '../data/logText';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

export type LogType = 'feed' | 'sleep' | 'diaper' | 'mood' | 'soothe' | 'milestone';

export interface LogEntry {
  id: string;
  type: LogType;
  /** Category name, e.g. 'Cữ ăn'. */
  label: string;
  /** What was picked, e.g. '80ml'. */
  detail: string;
  /** Emoji key understood by <Icon3D>. */
  icon: string;
  /** Epoch ms. */
  at: number;
  /** Length of a sleep or a breastfeed. */
  minutes?: number;
  /** Which breast, for a breastfeed. */
  side?: 'left' | 'right' | 'both';
  /** The one the baby finished on. With `side` 'both' only the clock knows. */
  lastSide?: 'left' | 'right';
  /** What the baby ate, for a meal. */
  note?: string;
}

export interface Measurement {
  id: string;
  at: number;
  weight?: number; // kg
  height?: number; // cm
  head?: number; // cm
  /** Where it was taken - D2 asks, because a clinic scale and a
   *  bathroom scale disagree and a mother wants to know which. */
  place?: string;
  note?: string;
}

const LOGS_KEY = 'bww.logs.v1.local';
const MEASURES_KEY = 'bww.measures.v1.local';

const VN_DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const pad2 = (n: number) => String(n).padStart(2, '0');
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

export function timeOf(at: number): string {
  const d = new Date(at);
  return `${d.getHours()}:${pad2(d.getMinutes())}`;
}

/** Spell out units so parents can read elapsed time without guessing. */
export function agoOf(at: number, now = Date.now()): string {
  const mins = Math.max(0, Math.round((now - at) / 60000));
  if (mins < 2) return 'Vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} giờ trước`;
  const days = Math.floor(hrs / 24);
  return days === 1 ? 'Hôm qua' : `${days} ngày trước`;
}

/** "Bú 2 giờ trước", "Ngủ dậy 40 phút trước", "Tã vừa xong": the last of each
 *  within a day, for the line on Tuần này. The kind a clock is counting is left
 *  out: "Ngủ dậy 2 giờ trước" is wrong while the baby sleeps. */
export function lastCares(newestFirst: readonly LogEntry[], counting?: 'feed' | 'sleep', now = Date.now()): string[] {
  return ([['feed', 'Bú'], ['sleep', 'Ngủ dậy'], ['diaper', 'Tã']] as const).flatMap(([type, label]) => {
    const e = newestFirst.find(l => l.type === type && !isMeal(l));
    if (!e || type === counting) return [];
    const at = e.at + (type === 'sleep' ? (e.minutes ?? minutesFrom(e.detail) ?? 0) * 60000 : 0);
    return now - at < 86400000 - 60000 ? [label + ' ' + agoOf(at, now).toLowerCase()] : [];
  });
}

/** 'Hôm nay · T4' / 'Hôm qua · T3' / '20/06 · T6'. */
export function dayLabel(at: number, now = Date.now()): string {
  const d = new Date(at);
  const dow = VN_DOW[d.getDay()];
  const diff = Math.round((startOfDay(new Date(now)) - startOfDay(d)) / 86400000);
  if (diff === 0) return `Hôm nay · ${dow}`;
  if (diff === 1) return `Hôm qua · ${dow}`;
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)} · ${dow}`;
}

export interface LogGroup {
  date: string;
  items: LogEntry[];
}

export interface LogApi {
  ready: boolean;
  logs: LogEntry[]; // newest first
  measurements: Measurement[]; // newest first
  /** Newest first, today's entries first, for Today's "Vừa ghi" strip. */
  recent: LogEntry[];
  /** Grouped by calendar day, newest day first, for the Nhật ký screen. */
  history: LogGroup[];
  latestMeasurement: Measurement | null;
  /** Most recent recorded value for a body metric, across measurements. */
  latestOf(metric: 'weight' | 'height' | 'head'): number | null;
  /** The same reading with the instant it was taken. A weight means
   *  nothing without the age it was taken at: judging a two-month-old's
   *  weight against a four-month-old's chart invents a problem. */
  latestEntryOf(metric: 'weight' | 'height' | 'head'): { value: number; at: number } | null;
  /** Today's entries of one type. */
  todayCount(type: LogType): number;
  /** True when the stored history could not be read. Writing is refused
   *  while this is set, because an empty screen means "we don't know
   *  what she has", not "she has nothing". */
  error: boolean;
  /** Try the read again, for the retry button. */
  reload(): void;
  /** Resolves with the stored entry once it is on disk. */
  addLog(entry: Omit<LogEntry, 'id' | 'at'> & { at?: number }): Promise<LogEntry>;
  /** Rewrites one entry in place. Rejects if it no longer exists. */
  updateLog(id: string, change: Partial<Omit<LogEntry, 'id'>>): Promise<LogEntry>;
  /** Takes one entry out and hands it back, for "Hoàn tác". */
  removeLog(id: string): Promise<LogEntry>;
  /** Puts a removed entry back as it was. */
  restoreLog(entry: LogEntry): Promise<void>;
  addMeasurement(m: Omit<Measurement, 'id' | 'at'> & { at?: number }): Promise<void>;
  /** Rewrites one measurement in place. Rejects if it no longer exists. */
  updateMeasurement(id: string, change: Partial<Omit<Measurement, 'id'>>): Promise<void>;
  removeMeasurement(id: string): Promise<void>;
  clearAll(): Promise<void>;
}

const Ctx = createContext<LogApi | null>(null);

export function useLogs(): LogApi {
  const c = useContext(Ctx);
  if (!c) throw new Error('useLogs must be used within <LogProvider>');
  return c;
}

const newestFirst = (a: { at: number }, b: { at: number }) => b.at - a.at;
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export function LogProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);

  /* Writes are serialised through this chain. Two saves in the same tick
     used to build their new array from the same stale render value, so
     the second overwrote the first and an entry vanished. */
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    let alive = true;
    setReady(false);
    setError(false);
    /* Nothing stale may stay on screen while the read is in flight, or a save
       in the gap before the new read lands writes them under the new key. */
    setLogs([]);
    setMeasurements([]);
    Promise.all([AsyncStorage.getItem(LOGS_KEY), AsyncStorage.getItem(MEASURES_KEY)])
      .then(([rawLogs, rawMeasures]) => {
        if (!alive) return;
        const l = rawLogs ? JSON.parse(rawLogs) : [];
        const m = rawMeasures ? JSON.parse(rawMeasures) : [];
        /* Valid JSON of the wrong shape is not an empty log. `.sort` on a
           non-array crashes a screen later, far from the cause. */
        if (!Array.isArray(l) || !Array.isArray(m)) throw new Error('shape');
        setLogs(l as LogEntry[]);
        setMeasurements(m as Measurement[]);
      })
      .catch(async () => {
        if (!alive) return;
        /* Everything she recorded is still on disk. Keep it there, keep
           the arrays empty, and refuse to write until a read succeeds:
           the old code started empty and let the next save overwrite her
           whole history with one entry. */
        setError(true);
        try {
          const raw = await AsyncStorage.getItem(LOGS_KEY);
          if (raw) await AsyncStorage.setItem(`${LOGS_KEY}.corrupt.${Date.now()}`, raw);
        } catch {
          /* best effort: the copy is a bonus, the refusal to write is the fix */
        }
      })
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  /* "Hôm nay" was computed once and cached until the next entry, so an app
     left open through a night feed kept counting yesterday's cữ until she
     logged something. Tick the day over instead. */
  const [dayStamp, setDayStamp] = useState(() => startOfDay(new Date()));
  useEffect(() => {
    const t = setInterval(() => {
      const d = startOfDay(new Date());
      setDayStamp((cur) => (cur === d ? cur : d));
    }, 60_000);
    return () => clearInterval(t);
  }, []);

  /* Write to disk FIRST, then to the screen. The old order showed the
     entry, then tried to save it: a failed write left her looking at a
     feed that was not recorded anywhere. */
  const commit = useCallback(
    <T,>(key: string, build: (cur: T[]) => T[], show: (next: T[]) => void, live: React.RefObject<T[]>) => {
      if (!ready || error) {
        return Promise.reject(new Error('log store not ready'));
      }
      const run = queue.current.then(async () => {
        const next = build(live.current);
        await AsyncStorage.setItem(key, JSON.stringify(next));
        /* The write queued behind this one starts before the next render. */
        live.current = next;
        show(next);
      });
      /* The chain must survive a rejection, or one failed save blocks
         every save after it. The caller still sees this one reject. */
      queue.current = run.catch(() => undefined);
      return run;
    },
    [ready, error]
  );

  /* Refs so a queued write reads the latest arrays, not the ones captured
     when the button was pressed. */
  const logsRef = useRef(logs);
  logsRef.current = logs;
  const measRef = useRef(measurements);
  measRef.current = measurements;

  const addLog = useCallback<LogApi['addLog']>(
    (entry) => {
      const item: LogEntry = { ...entry, id: newId(), at: entry.at ?? Date.now() };
      return commit<LogEntry>(
        LOGS_KEY,
        (cur) => [item, ...cur].sort(newestFirst),
        setLogs,
        logsRef
      ).then(() => item);
    },
    [commit]
  );

  const updateLog = useCallback<LogApi['updateLog']>(
    async (id, change) => {
      let saved: LogEntry | undefined;
      await commit<LogEntry>(
        LOGS_KEY,
        (cur) => {
          const old = cur.find((l) => l.id === id);
          if (!old) throw new Error('log entry is gone');
          const next = { ...old, ...change };
          saved = next;
          return cur.map((l) => (l.id === id ? next : l)).sort(newestFirst);
        },
        setLogs,
        logsRef
      );
      return saved!;
    },
    [commit]
  );

  const removeLog = useCallback<LogApi['removeLog']>(
    async (id) => {
      let gone: LogEntry | undefined;
      await commit<LogEntry>(
        LOGS_KEY,
        (cur) => {
          gone = cur.find((l) => l.id === id);
          if (!gone) throw new Error('log entry is gone');
          return cur.filter((l) => l.id !== id);
        },
        setLogs,
        logsRef
      );
      return gone!;
    },
    [commit]
  );

  const restoreLog = useCallback<LogApi['restoreLog']>(
    (entry) =>
      commit<LogEntry>(
        LOGS_KEY,
        (cur) => [entry, ...cur.filter((l) => l.id !== entry.id)].sort(newestFirst),
        setLogs,
        logsRef
      ),
    [commit]
  );

  const addMeasurement = useCallback<LogApi['addMeasurement']>(
    (m) => {
      const item: Measurement = { ...m, id: newId(), at: m.at ?? Date.now() };
      return commit<Measurement>(
        MEASURES_KEY,
        (cur) => [item, ...cur].sort(newestFirst),
        setMeasurements,
        measRef
      );
    },
    [commit]
  );

  const updateMeasurement = useCallback<LogApi['updateMeasurement']>(
    (id, change) =>
      commit<Measurement>(
        MEASURES_KEY,
        (cur) => {
          if (!cur.some((m) => m.id === id)) throw new Error('measurement is gone');
          return cur.map((m) => (m.id === id ? { ...m, ...change } : m)).sort(newestFirst);
        },
        setMeasurements,
        measRef
      ),
    [commit]
  );

  const removeMeasurement = useCallback<LogApi['removeMeasurement']>(
    (id) =>
      commit<Measurement>(MEASURES_KEY, (cur) => cur.filter((m) => m.id !== id), setMeasurements, measRef),
    [commit]
  );

  const clearAll = useCallback(async () => {
    await AsyncStorage.multiRemove([LOGS_KEY, MEASURES_KEY]);
    setLogs([]);
    setMeasurements([]);
  }, []);

  const history = useMemo<LogGroup[]>(() => {
    const groups: LogGroup[] = [];
    let currentKey = '';
    for (const l of logs) {
      const key = String(startOfDay(new Date(l.at)));
      if (key !== currentKey) {
        groups.push({ date: dayLabel(l.at), items: [] });
        currentKey = key;
      }
      groups[groups.length - 1].items.push(l);
    }
    return groups;
  }, [logs]);

  const api = useMemo<LogApi>(() => {
    const todayStart = dayStamp;
    return {
      ready,
      error,
      reload,
      logs,
      measurements,
      recent: logs.slice(0, 6),
      history,
      latestMeasurement: measurements[0] ?? null,
      latestOf: (metric) => {
        const hit = measurements.find((m) => m[metric] != null);
        return hit ? (hit[metric] as number) : null;
      },
      latestEntryOf: (metric) => {
        const hit = measurements.find((m) => m[metric] != null);
        return hit ? { value: hit[metric] as number, at: hit.at } : null;
      },
      todayCount: (type) => logs.filter((l) => l.type === type && l.at >= todayStart).length,
      addLog,
      updateLog,
      removeLog,
      restoreLog,
      addMeasurement,
      updateMeasurement,
      removeMeasurement,
      clearAll,
    };
  }, [ready, error, reload, dayStamp, logs, measurements, history, addLog, updateLog, removeLog, restoreLog, addMeasurement, updateMeasurement, removeMeasurement, clearAll]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
