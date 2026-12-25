/* ============================================================
   LOCK CONTEXT: the Face ID / Touch ID lock on this phone.

   There is no login and no account. The baby's data lives on the
   mother's phone, and this is the lock on the door. It used to be
   called auth, which was a generous word for a six-digit code the app
   printed on its own screen.

   Boots locked when she turned the lock on and the device can still
   open it, so a phone that lost its biometrics never strands her.
   ============================================================ */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const FACE_ID_KEY = 'bww.faceid.v1';

export interface LockApi {
  /** False until the stored preference has been read. */
  ready: boolean;
  /** Device has Face ID / Touch ID hardware with biometrics enrolled. */
  faceIdSupported: boolean;
  /** She has turned the lock on. */
  faceIdEnabled: boolean;
  /** Enabling prompts first; resolves false when the prompt fails or is dismissed. */
  setFaceIdEnabled(on: boolean): Promise<boolean>;
  /** True while the app is waiting to be unlocked. */
  locked: boolean;
  unlock(): Promise<boolean>;
  /** Shows the lock screen now, so she sees what she has just switched on. */
  lockNow(): void;
  /** The lock screen may ask for Face ID by itself on a cold start, not when
   *  she arrived there a second after passing the same check. */
  askOnOpen: boolean;
}

const Ctx = createContext<LockApi | null>(null);

export function useLock(): LockApi {
  const c = useContext(Ctx);
  if (!c) throw new Error('useLock must be used within <LockProvider>');
  return c;
}

async function biometricsAvailable(): Promise<boolean> {
  try {
    return (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
  } catch {
    return false;
  }
}

async function promptBiometric(): Promise<boolean> {
  try {
    const res = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Mở khóa Muby',
      cancelLabel: 'Để sau',
      /* The passcode fallback is the way back in when a scan keeps
         failing. Without an account there is nothing else to fall back
         on, so it must stay enabled. */
      disableDeviceFallback: false,
      fallbackLabel: 'Dùng mật mã máy',
    });
    return res.success;
  } catch {
    return false;
  }
}

export function LockProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [faceIdSupported, setFaceIdSupported] = useState(false);
  const [faceIdEnabled, setEnabled] = useState(false);
  const [locked, setLocked] = useState(false);
  const [askOnOpen, setAskOnOpen] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      const supported = await biometricsAvailable();
      let enabled = false;
      try {
        enabled = (await AsyncStorage.getItem(FACE_ID_KEY)) === '1';
      } catch {}
      if (!alive) return;
      setFaceIdSupported(supported);
      setEnabled(enabled);
      setLocked(enabled && supported);
      setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const api = useMemo<LockApi>(
    () => ({
      ready,
      faceIdSupported,
      faceIdEnabled,
      setFaceIdEnabled: async (on) => {
        if (on) {
          if (!(await biometricsAvailable())) return false;
          if (!(await promptBiometric())) return false;
        }
        /* Write before the switch moves. A switch that flips and then
           forgets on the next launch is worse than one that refuses. */
        try {
          if (on) await AsyncStorage.setItem(FACE_ID_KEY, '1');
          else await AsyncStorage.removeItem(FACE_ID_KEY);
        } catch {
          return false;
        }
        setEnabled(on);
        return true;
      },
      locked,
      unlock: async () => {
        const ok = await promptBiometric();
        if (ok) setLocked(false);
        return ok;
      },
      lockNow: () => {
        setAskOnOpen(false);
        setLocked(true);
      },
      askOnOpen,
    }),
    [ready, faceIdSupported, faceIdEnabled, locked, askOnOpen]
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
