/* ============================================================
   LOG CONTEXT — everything mama records, persisted per account.

   Quick Log entries (cữ ăn / giấc ngủ / tã / cảm xúc / dỗ bé) and body
   measurements both live here. Before this existed both flows only showed
   a success toast and dropped the input on the floor.
   ============================================================ */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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

/** '1g trước' / '25p trước' / 'Vừa xong' — matches the design's phrasing. */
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
  /** Newest first, today's entries first — for Today's "Vừa ghi" strip. */
  recent: LogEntry[];
  /** Grouped by calendar day, newest day first — for the Nhật ký screen. */
  history: LogGroup[];
  latestMeasurement: Measurement | null;
  /** Most recent recorded value for a body metric, across measurements. */
  latestOf(metric: 'weight' | 'height' | 'head'): number | null;
  /** Today's entries of one type. */
  todayCount(type: LogType): number;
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
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);

  useEffect(() => {
    let alive = true;
    setReady(false);
    Promise.all([AsyncStorage.getItem(logsKey(account)), AsyncStorage.getItem(measuresKey(account))])
      .then(([rawLogs, rawMeasures]) => {
        if (!alive) return;
        setLogs(rawLogs ? (JSON.parse(rawLogs) as LogEntry[]) : []);
        setMeasurements(rawMeasures ? (JSON.parse(rawMeasures) as Measurement[]) : []);
      })
      .catch(() => {
        // A failed read shouldn't wipe what's on screen — just start empty.
        if (alive) {
          setLogs([]);
          setMeasurements([]);
        }
      })
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [account]);

  const addLog = useCallback<LogApi['addLog']>(
    async (entry) => {
      const item: LogEntry = { ...entry, id: newId(), at: entry.at ?? Date.now() };
      const next = [item, ...logs].sort((a, b) => b.at - a.at);
      setLogs(next);
      await AsyncStorage.setItem(logsKey(account), JSON.stringify(next));
    },
    [logs, account]
  );

  const addMeasurement = useCallback<LogApi['addMeasurement']>(
    async (m) => {
      const item: Measurement = { ...m, id: newId(), at: m.at ?? Date.now() };
      const next = [item, ...measurements].sort((a, b) => b.at - a.at);
      setMeasurements(next);
      await AsyncStorage.setItem(measuresKey(account), JSON.stringify(next));
    },
    [measurements, account]
  );

  const clearAll = useCallback(async () => {
    setLogs([]);
    setMeasurements([]);
    await AsyncStorage.multiRemove([logsKey(account), measuresKey(account)]);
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
    const todayStart = startOfDay(new Date());
    return {
      ready,
      logs,
      measurements,
      recent: logs.slice(0, 6),
      history,
      latestMeasurement: measurements[0] ?? null,
      latestOf: (metric) => {
        const hit = measurements.find((m) => m[metric] != null);
        return hit ? (hit[metric] as number) : null;
      },
      todayCount: (type) => logs.filter((l) => l.type === type && l.at >= todayStart).length,
      addLog,
      addMeasurement,
      clearAll,
    };
  }, [ready, logs, measurements, history, addLog, addMeasurement, clearAll]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
