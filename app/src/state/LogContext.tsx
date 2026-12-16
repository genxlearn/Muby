/* ============================================================
   LOG CONTEXT: everything mama records, persisted per account.

   Quick Log entries (cữ ăn / giấc ngủ / tã / cảm xúc / dỗ bé) and body
   measurements both live here. Before this existed both flows only showed
   a success toast and dropped the input on the floor.
   ============================================================ */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../auth/AuthContext';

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

const logsKey = (account: string) => `bww.logs.v1.${account}`;
const measuresKey = (account: string) => `bww.measures.v1.${account}`;

const VN_DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const pad2 = (n: number) => String(n).padStart(2, '0');
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

export function timeOf(at: number): string {
  const d = new Date(at);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/** '1g trước' / '25p trước' / 'Vừa xong', matches the design's phrasing. */
export function agoOf(at: number, now = Date.now()): string {
  const mins = Math.max(0, Math.round((now - at) / 60000));
  if (mins < 2) return 'Vừa xong';
  if (mins < 60) return `${mins}p trước`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}g trước`;
  const days = Math.floor(hrs / 24);
  return days === 1 ? 'Hôm qua' : `${days} ngày trước`;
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
  addLog(entry: Pick<LogEntry, 'type' | 'label' | 'detail' | 'icon'> & { at?: number }): Promise<void>;
  addMeasurement(m: Omit<Measurement, 'id' | 'at'> & { at?: number }): Promise<void>;
  clearAll(): Promise<void>;
}

const Ctx = createContext<LogApi | null>(null);

export function useLogs(): LogApi {
  const c = useContext(Ctx);
  if (!c) throw new Error('useLogs must be used within <LogProvider>');
  return c;
}

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export function LogProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const account = auth.session?.phone ?? 'local';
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
    /* Her previous account's entries must not stay on screen, or a save
       in the gap before the new read lands writes them under the new key. */
    setLogs([]);
    setMeasurements([]);
    Promise.all([AsyncStorage.getItem(logsKey(account)), AsyncStorage.getItem(measuresKey(account))])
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
          const raw = await AsyncStorage.getItem(logsKey(account));
          if (raw) await AsyncStorage.setItem(`${logsKey(account)}.corrupt.${Date.now()}`, raw);
        } catch {
          /* best effort: the copy is a bonus, the refusal to write is the fix */
        }
      })
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [account, attempt]);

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
    <T,>(key: string, build: (cur: T[]) => T[], apply: (next: T[]) => void, cur: () => T[]) => {
      if (!ready || error) {
        return Promise.reject(new Error('log store not ready'));
      }
      const run = queue.current.then(async () => {
        const next = build(cur());
        await AsyncStorage.setItem(key, JSON.stringify(next));
        apply(next);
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
        logsKey(account),
        (cur) => [item, ...cur].sort((a, b) => b.at - a.at),
        setLogs,
        () => logsRef.current
      );
    },
    [commit, account]
  );

  const addMeasurement = useCallback<LogApi['addMeasurement']>(
    (m) => {
      const item: Measurement = { ...m, id: newId(), at: m.at ?? Date.now() };
      return commit<Measurement>(
        measuresKey(account),
        (cur) => [item, ...cur].sort((a, b) => b.at - a.at),
        setMeasurements,
        () => measRef.current
      );
    },
    [commit, account]
  );

  const clearAll = useCallback(async () => {
    await AsyncStorage.multiRemove([logsKey(account), measuresKey(account)]);
    setLogs([]);
    setMeasurements([]);
  }, [account]);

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
      addMeasurement,
      clearAll,
    };
  }, [ready, error, reload, dayStamp, logs, measurements, history, addLog, addMeasurement, clearAll]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
