/* ============================================================
   BABY CONTEXT: the baby profile, kept on this phone, plus everything
   derived from the real date of birth via leapEngine.
   ============================================================ */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BabyProfile, BabyState, computeBabyState } from '../data/leapEngine';

const BABY_KEY = 'bww.baby.v1.local';

/** Fallback shown before onboarding finishes (matches the design sample). */
const SAMPLE_DOB = (() => {
  const d = new Date();
  d.setDate(d.getDate() - 105); // ~15 weeks → mid-Leap 4, like the prototype
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
})();

export interface BabyApi {
  ready: boolean;
  /** True when the stored profile could not be read; Today shows the retry banner. */
  error: boolean;
  /** Re-attempt the load after an error. */
  reload(): void;
  /** Null until onboarding has saved a baby. */
  baby: BabyProfile | null;
  /** Display name, baby's name or the affectionate default. */
  displayName: string;
  /** The same name for the middle of a sentence: "Leap 8 của bé". */
  inlineName: string;
  /** Derived, always available (uses a sample DOB before onboarding). */
  state: BabyState;
  saveBaby(profile: BabyProfile): Promise<void>;
  clear(): void;
  /** Erases the stored profile from the phone. */
  deleteAll(): Promise<void>;
}

const Ctx = createContext<BabyApi | null>(null);

export function useBaby(): BabyApi {
  const c = useContext(Ctx);
  if (!c) throw new Error('useBaby must be used within <BabyProvider>');
  return c;
}

export function BabyProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [baby, setBaby] = useState<BabyProfile | null>(null);
  // re-derive at least daily so the age rolls over correctly on long-running apps
  const [dayStamp, setDayStamp] = useState(() => new Date().toDateString());

  useEffect(() => {
    let alive = true;
    setReady(false);
    AsyncStorage.getItem(BABY_KEY)
      .then((raw) => {
        if (!alive) return;
        setBaby(raw ? (JSON.parse(raw) as BabyProfile) : null);
        setError(false);
      })
      .catch(() => {
        // Keep whatever is already on screen and let Today offer a retry.
        if (alive) setError(true);
      })
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [attempt]);

  useEffect(() => {
    const t = setInterval(() => {
      const stamp = new Date().toDateString();
      setDayStamp((prev) => (prev === stamp ? prev : stamp));
    }, 60 * 1000);
    return () => clearInterval(t);
  }, []);

  /* Disk first, then the screen. A profile that shows up in the UI and
     is missing on the next launch sends her through onboarding again. */
  const saveBaby = useCallback(async (profile: BabyProfile) => {
    await AsyncStorage.setItem(BABY_KEY, JSON.stringify(profile));
    setBaby(profile);
  }, []);

  const state = useMemo(
    () => computeBabyState(baby?.dob ?? SAMPLE_DOB, baby?.dueDate),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [baby?.dob, baby?.dueDate, dayStamp]
  );

  const api = useMemo<BabyApi>(
    () => ({
      ready,
      error,
      reload: () => setAttempt((n) => n + 1),
      baby,
      displayName: baby?.name?.trim() || 'Bé',
      inlineName: baby?.name?.trim() || 'bé',
      state,
      saveBaby,
      clear: () => setBaby(null),
      deleteAll: async () => {
        await AsyncStorage.removeItem(BABY_KEY);
        setBaby(null);
      },
    }),
    [ready, error, baby, state, saveBaby]
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
