import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { remindersBlocked, remindersEnabled, setRemindersEnabled } from '../data/notifications';
import { useBaby } from './BabyContext';

/** The Leap reminders. `on` is null while the stored choice is being read;
 *  `blocked` when only iPhone's own settings can let them through. */
export function useReminders() {
  const { baby } = useBaby();
  const [on, setOn] = useState<boolean | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const read = useCallback(async () => {
    const next = await Promise.all([remindersEnabled(), remindersBlocked()]);
    setOn(next[0]);
    setBlocked(next[1]);
  }, []);
  useEffect(() => {
    void read();
    /* She may have been to iPhone's settings and back. */
    const sub = AppState.addEventListener('change', s => s === 'active' && void read());
    return () => sub.remove();
  }, [read]);
  const change = async (next: boolean) => {
    if (busy) return false;
    setBusy(true);
    const ok = await setRemindersEnabled(next, baby);
    setBusy(false);
    if (ok) setOn(next);
    else setBlocked(await remindersBlocked());
    return ok;
  };
  return { on, blocked, busy, change };
}
